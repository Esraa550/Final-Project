const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { authenticate, authorize } = require("../middlewares/auth");
const { body } = require("express-validator");

// Admin only
router.get("/", authenticate, userController.getAllUsers);
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  userController.deleteUser
);
// Public access for mechanic profiles (clients can view mechanic profiles)
router.get("/:id", authenticate, userController.getUserById);
router.put("/:id", authenticate, userController.updateUser);

// Profile update endpoint
router.patch("/profile", authenticate, userController.updateUser);

// Update mechanic availability
router.patch("/availability", authenticate, userController.updateAvailability);

// Notifications routes
router.get("/notifications", authenticate, userController.getNotifications);
router.patch("/notifications/:id/read", authenticate, userController.markNotificationAsRead);
router.patch("/notifications/mark-all-read", authenticate, userController.markAllNotificationsAsRead);

// Upload profile avatar
router.post("/:id/avatar", authenticate, require("../middlewares/upload").single('avatar'), userController.uploadAvatar);

// Public route for viewing mechanics (no authentication required)
router.get("/mechanics/public", userController.getPublicMechanics);

// Get available mechanics near location
router.get("/mechanics/available", authenticate, userController.getAvailableMechanics);

// Get mechanic reviews
router.get("/:id/reviews", authenticate, userController.getMechanicReviews);

// Get mechanic location
router.get("/:id/location", authenticate, userController.getMechanicLocation);

// Update mechanic location
router.post("/:id/location", authenticate, authorize("mechanic"), userController.updateMechanicLocation);

// Admin routes for mechanic profile approval
router.get("/admin/pending-updates", authenticate, authorize("admin"), userController.getPendingMechanicUpdates);
router.patch("/:id/approve-updates", authenticate, authorize("admin"), userController.approveMechanicUpdates);

module.exports = router;
