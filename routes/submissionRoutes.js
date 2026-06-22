const express=require("express");
const router=express.Router();

const {submitAssignment,
    viewSubmission,
    getAllSubmission,
    gradeSubmission}=require("../controllers/submissionController");

const {auth,restrictTo}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {submitAssignmentSchema}=require("../schemas/submissionModel/submitAssignmentSchema");
const {gradeSubmissionSchema}=require("../schemas/submissionModel/gradeSubmissionSchema");

router.post("/:id/submit",auth,restrictTo("student"),validator(submitAssignmentSchema),submitAssignment);
router.get("/my-submissions",auth,restrictTo("student"),viewSubmission);

router.get("/:id/submissions",auth,restrictTo("teacher"),getAllSubmission);
router.post("/:id/grade",auth,restrictTo("teacher"),validator(gradeSubmissionSchema),gradeSubmission);

module.exports=router;