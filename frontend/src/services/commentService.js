import api from './api';

const commentService = {
  edit:   (commentId, data) => api.patch(`/comments/${commentId}`, data),
  remove: (commentId)       => api.delete(`/comments/${commentId}`),
};

export default commentService;
