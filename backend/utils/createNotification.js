const Notification = require("../models/Notification");

/**
 * Creates a notification, unless the sender and recipient are the same person
 * (e.g. liking or commenting on your own post shouldn't notify you).
 *
 * @param {Object} params
 * @param {String} params.recipientId - user who should see the notification
 * @param {String} params.senderId - user who triggered it
 * @param {String} params.senderUsername - used to build the display message
 * @param {"like"|"comment"|"follow"} params.type
 * @param {String} [params.postId] - relevant post, omitted for "follow"
 */
const createNotification = async ({ recipientId, senderId, senderUsername, type, postId }) => {
  if (String(recipientId) === String(senderId)) {
    return null; // don't notify users about their own actions
  }

  const messages = {
    like: `${senderUsername} liked your post`,
    comment: `${senderUsername} commented on your post`,
    follow: `${senderUsername} started following you`,
  };

  try {
    return await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type,
      post: postId || null,
      message: messages[type],
    });
  } catch (error) {
    // Notifications are a nice-to-have side effect — never let a failure here
    // break the like/comment/follow action that triggered it.
    console.error("Failed to create notification:", error.message);
    return null;
  }
};

module.exports = createNotification;
