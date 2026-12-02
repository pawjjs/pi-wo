import express from "express";

const router = express.Router();

router.get("/GetTest", (req, res) => {
    res.json({ message: "Wynik tutaj" });
});

router.post("/PostTest", (req, res)=> {
    res.json({ message: "Wynik POST tutaj" });
})

export default router;