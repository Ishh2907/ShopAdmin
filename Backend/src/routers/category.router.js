import {Router} from "express";
import{ create , deleteById , read , readById , statusUpdate, updateByID} from "../controllers/category.controllers.js";
const router = Router();

router.post("/create", create);
router.get("/", read);
router.get("/:id", readById);
router.delete("/delete/:id", deleteById);
router.patch("/status-update/:id", statusUpdate);
router.put("/update/:id", updateByID);

export default router;
