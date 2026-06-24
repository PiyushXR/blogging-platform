import api from './api';

const blogService = {
  getAll:      (params)       => api.get('/blogs', { params }),
  getOne:      (identifier)   => api.get(`/blogs/${identifier}`),
  create:      (data)         => api.post('/blogs', data),
  update:      (id, data)     => api.patch(`/blogs/${id}`, data),
  remove:      (id)           => api.delete(`/blogs/${id}`),
  getComments: (blogId, params) => api.get(`/blogs/${blogId}/comments`, { params }),
  addComment:  (blogId, data) => api.post(`/blogs/${blogId}/comments`, data),
};

export default blogService;
