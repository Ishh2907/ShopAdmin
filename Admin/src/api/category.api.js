import axios from "axios";
async function fetchCategories() {
    try {
        const response = await axios.get("http://localhost:5000/api/categories");
        return response.data;
    } catch (error) {
        console.error("Error fetching categories:", error);
        throw error;
    }
}

export default fetchCategories;