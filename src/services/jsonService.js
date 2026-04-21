import axios from "axios";

const API = "http://localhost:3001";

// GET categories
export const getCategories = async () => {
  return await axios.get(`${API}/categories`);
};

// ADD category
export const addCategory = async (data) => {
  return await axios.post(`${API}/categories`, data);
};

// DELETE category
export const deleteCategory = async (id) => {
  return await axios.delete(`${API}/categories/${id}`);
};

// MODIFY category
export const updateCategory = async (id, data) => {
  return await axios.put(`${API}/categories/${id}`, data);
};

// ARTICLES

export const getArticles = async () => {
  return await axios.get("http://localhost:3001/articles");
};

export const addArticle = async (data) => {
  return await axios.post("http://localhost:3001/articles", data);
};

export const deleteArticle = async (id) => {
  return await axios.delete(`http://localhost:3001/articles/${id}`);
};

export const updateArticle = async (id, data) => {
  return await axios.put(`http://localhost:3001/articles/${id}`, data);
};