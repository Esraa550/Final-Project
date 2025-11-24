const Notification = require("../models/Notification");

exports.getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Filter notifications based on user role
    let query = { recipientId: req.user.id };

    if (req.user.role === "workshop") {
      // Workshops only get notifications about their products - FIXED: no booking notifications
      query.type = "product_order";
    } else if (req.user.role === "mechanic") {
      // Mechanics get booking-related notifications
      query.type = {
        $in: ["booking_request", "booking_accepted", "booking_completed"],
      };
    } else if (req.user.role === "client") {
      // Clients get order and booking notifications
      query.type = { $in: ["order_status_update", "booking_status_update"] };
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Ensure mechanic notifications include customer name for display
    if (req.user.role === "mechanic" && notifications && notifications.length) {
      const User = require("../models/User");
      for (let notif of notifications) {
        try {
          if (!notif.data) notif.data = {};
          if (!notif.data.customerName && notif.data.customerId) {
            // customerId could be ObjectId or string
            const customer = await User.findById(notif.data.customerId).select(
              "name"
            );
            notif.data.customerName =
              customer && customer.name ? customer.name : "عميل غير معروف";
            // Persist the augmented data (non-destructive)
            await notif.save();
          }
        } catch (e) {
          console.error(
            "Error resolving customer name for notification",
            notif._id,
            e
          );
        }
      }
    }

    const total = await Notification.countDocuments(query);

    res.json({
      notifications,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    next(err);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    if (notification.recipientId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    notification.read = true;
    await notification.save();

    res.json({ message: "Notification marked as read" });
  } catch (err) {
    next(err);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    // Filter notifications based on user role for security
    let query = { recipientId: req.user.id };

    if (req.user.role === "workshop") {
      // Workshops only get notifications about their products - FIXED: no booking notifications
      query.type = "product_order";
    } else if (req.user.role === "mechanic") {
      query.type = {
        $in: ["booking_request", "booking_accepted", "booking_completed"],
      };
    } else if (req.user.role === "client") {
      query.type = { $in: ["order_status_update", "booking_status_update"] };
    }

    await Notification.updateMany(query, { read: true });

    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    next(err);
  }
};
