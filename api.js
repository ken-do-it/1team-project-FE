import axios from 'axios';

// CRA í™˜ê²½ ë³€ìˆ˜ ì‚¬ìš© (REACT_APP_*), ê¸°ë³¸ì€ /video-api í”„ë¡ì‹œ
const API_BASE_URL =
  process.env.REACT_APP_VIDEO_API_URL ||
  process.env.REACT_APP_API_BASE_URL ||
  '/video-api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Video API
export const videoAPI = {
  // Get all videos
  getVideos: async (skip = 0, limit = 20) => {
    try {
      const response = await api.get('/videos/', {
        params: { skip, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching videos:', error);
      throw error;
    }
  },

  // Get single video
  getVideo: async (videoId) => {
    try {
      const response = await api.get(`/videos/${videoId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching video:', error);
      throw error;
    }
  },

  // Search videos
  searchVideos: async (query, skip = 0, limit = 20) => {
    try {
      const response = await api.get('/videos/search', {
        params: { q: query, skip, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching videos:', error);
      throw error;
    }
  },

  // Upload video
  uploadVideo: async (file, onUploadProgress) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress,
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading video:', error);
      throw error;
    }
  },

  // Delete video
  deleteVideo: async (videoId) => {
    try {
      const response = await api.delete(`/videos/${videoId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting video:', error);
      throw error;
    }
  },

  // Update video
  updateVideo: async (videoId, file = null, originalFilename = null, onUploadProgress = null) => {
    try {
      const formData = new FormData();

      if (file) {
        formData.append('file', file);
      }

      if (originalFilename) {
        formData.append('original_filename', originalFilename);
      }

      const response = await api.put(`/videos/${videoId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress,
      });
      return response.data;
    } catch (error) {
      console.error('Error updating video:', error);
      throw error;
    }
  },

  // Get video stream URL
  getStreamUrl: (videoId) => {
    return `${API_BASE_URL}/videos/${videoId}/stream`;
  },

  // Get video download URL
  getDownloadUrl: (videoId) => {
    return `${API_BASE_URL}/videos/${videoId}/download`;
  },
};

// Like API
export const likeAPI = {
  // Toggle like (ì¢‹ì•„ìš” í† ê¸€)
  toggleLike: async (videoId) => {
    try {
      const response = await api.post(`/videos/${videoId}/like`);
      return response.data;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  },

  // Get like status (ì¢‹ì•„ìš” ìƒíƒœ ì¡°íšŒ)
  getLikeStatus: async (videoId) => {
    try {
      const response = await api.get(`/videos/${videoId}/like`);
      return response.data;
    } catch (error) {
      console.error('Error fetching like status:', error);
      throw error;
    }
  },
};

// Comment API
export const commentAPI = {
  // Get comments for a video
  getComments: async (videoId, skip = 0, limit = 20) => {
    try {
      const response = await api.get(`/videos/${videoId}/comments`, {
        params: { skip, limit },
      });
      return response.data; // { total, comments }
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  // Add a new comment
  addComment: async (videoId, content) => {
    try {
      const response = await api.post(`/videos/${videoId}/comments`, {
        content,
      });
      return response.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  // Update a comment
  updateComment: async (videoId, commentId, content) => {
    try {
      const response = await api.patch(`/videos/${videoId}/comments/${commentId}`, {
        content,
      });
      return response.data;
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  },

  // Delete a comment
  deleteComment: async (videoId, commentId) => {
    try {
      const response = await api.delete(`/videos/${videoId}/comments/${commentId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  },
};

export default api;
