import { useState, useEffect } from "react";
import api from "../api/axiosInstance"; // Import the axios instance
import { getCategories } from "../utils/localStorage";

function useCategory(){
    const [categories, setCategories] = useState(getCategories());
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);

      async function fetchAndSetCategories() {
  try {
    const response = await api.get("/categories");
    if(response.data.success){
      localStorage.setItem("categories", JSON.stringify(response.data.data));
    }

    console.log("API Response:", response.data);

    setCategories(response.data.data);
  } catch (error) {
    console.log("Category Error:", error);
    setError(error);
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {
    fetchAndSetCategories();
  }, []);


  return{
    categories,
    loading,
    error
  }
}

export default useCategory;