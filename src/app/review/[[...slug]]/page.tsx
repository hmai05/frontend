"use client";

import { useEffect, useState, use, useRef } from "react";
import {
  Stack,
  Box,
  Typography,
  Container,
  Button,
  IconButton,
  Link,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ReviewQuestion from "@/components/review/Question";
import { Answer } from "@/types/review_qa";
import { useRouter } from "next/navigation";
import { reviewQuestions } from "@/lib/reviewQuestions";
import { submitReview } from "@/lib/api";
import { scrollToTop } from "@/lib/utils";
import { Alert } from "@mui/material";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";

interface ReviewPageProps {
  params: Promise<{ slug?: string[] }>;
}

function ReviewPage({ params }: ReviewPageProps) {
  const resolvedParams = use(params);
  const schoolSlug = resolvedParams.slug?.[0];
  const router = useRouter();
  const [announcement, setAnnouncement] = useState<string>("");
  // Separate, urgent message for missing required answers (read even right
  // after the screen reader says "Next step, button")
  const [errorAnnouncement, setErrorAnnouncement] = useState<string>("");
  const [error, setError] = useState<string>("");
  // UI state used to disable submit button while request is in flight
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Synchronous lock to block duplicate submit events before React re-renders
  const submitLockRef = useRef(false);
  //Store answers to questions
  const [answers, setAnswers] = useState<Answer>(() => {
    const initialAnswers: Answer = {};

    const schoolQuestion = reviewQuestions.find(
      (q) => q.type === "school-select",
    );

    if (schoolSlug && schoolQuestion) {
      initialAnswers[schoolQuestion.id] = schoolSlug;
    }

    return initialAnswers;
  });

  // Step management
  const [currentStep, setCurrentStep] = useState(0);
  const STEPS = ["Step 1", "Step 2", "Step 3", "Step 4"];
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  // When the step changes, move keyboard focus to the "Step X of 4" heading
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(currentStep);
  useEffect(() => {
    if (previousStep.current !== currentStep) {
      stepHeadingRef.current?.focus();
      previousStep.current = currentStep;
    }
  }, [currentStep]);

  // When Next/Submit finds unanswered required questions, the screen reader
  // reads them BY NAME through the live region, e.g.
  // "Please answer 2 required questions before continuing: Which university
  //  are you reviewing? What is your relationship to this university?"
  const announceErrors = (errors: Record<string, string>) => {
    const names = reviewQuestions
      .filter((q) => errors[q.id])
      .map((q) => q.question);
    const count = names.length;
    const message =
      count === 1
        ? `Please answer 1 required question before continuing: ${names[0]}`
        : `Please answer ${count} required questions before continuing: ${names.join(" ")}`;
    // Clear first, then set, so the message is read again on EVERY click
    // (screen readers ignore a live region whose text didn't change).
    // The short wait lets the screen reader finish saying "Next step, button"
    // before the error is read.
    setErrorAnnouncement("");
    setTimeout(() => setErrorAnnouncement(message), 400);
  };

  // Move keyboard focus to a question's input (used by the error summary links)
  const focusQuestion = (questionId: string) => {
    const container = document.getElementById(`${questionId}-question`);
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      'input:not([type="hidden"]):not([aria-hidden="true"]):not([tabindex="-1"]), textarea, [role="combobox"], [role="radio"]',
    );
    container.scrollIntoView({ behavior: "smooth", block: "center" });
    (target ?? container).focus({ preventScroll: true });
  };

  // Questions on this step that currently have an error, in page order
  const errorQuestions = reviewQuestions.filter((q) => validationErrors[q.id]);

  // Filter questions based on conditional logic AND current step
  const visibleQuestions = reviewQuestions.filter((question) => {
    // First check if question belongs to current step category
    if (question.category !== STEPS[currentStep]) {
      return false;
    }

    // Then check conditional logic
    const parentQuestion = reviewQuestions.find(
      (q) =>
        q.type === "yes-no" &&
        q.conditional &&
        q.followUpQuestionId === question.id, // Parent's followUpQuestionId points to this question
    );

    if (parentQuestion) {
      return answers[parentQuestion.id] === "yes"; //Question is shown only if parent was answered 'yes'
    }

    return true; //Question is not conditional, show it
  });

  const handleCancel = () => {
    router.back();
  };
  // Handle answer changes
  const handleAnswerChange = (
    questionId: string,
    value: string | number | boolean | Date | null | string[],
  ) => {
    setAnswers((prev) => {
      const newAnswers = { ...prev, [questionId]: value };

      // Check if this answer triggers a conditional question
      const question = reviewQuestions.find((q) => q.id === questionId);
      if (
        question?.type === "yes-no" &&
        question.conditional &&
        question.followUpQuestionId
      ) {
        if (value === "yes") {
          const followUpQuestion = reviewQuestions.find(
            (q) => q.id === question.followUpQuestionId,
          );
          if (followUpQuestion) {
            setAnnouncement(
              `Additional question appeared: ${followUpQuestion.question}`,
            );
          }
        } else if (value === "no") {
          setAnnouncement(`Follow-up question hidden`);
        }
      }

      return newAnswers;
    });
  };

  // Validate required fields for current step
  const validateCurrentStep = () => {
    const errors: Record<string, string> = {};
    const stepQuestions = visibleQuestions.filter(
      (q) => q.category === STEPS[currentStep]
    );

    stepQuestions.forEach((question) => {
      if (question.required) {
        const answer = answers[question.id];
        // Check if answer is empty
        if (
          answer === undefined ||
          answer === null ||
          answer === "" ||
          (Array.isArray(answer) && answer.length === 0)
        ) {
          errors[question.id] = "This field is required";
        }
      }
    });

    setValidationErrors(errors);
    return errors;
  };

  // Navigation handlers
  const handleNext = () => {
    const errors = validateCurrentStep();
    if (Object.keys(errors).length === 0) {
      if (currentStep < STEPS.length - 1) {
        setCurrentStep((prev) => prev + 1);
        setValidationErrors({});
        setErrorAnnouncement("");
        scrollToTop();
      }
    } else {
      announceErrors(errors);
    }
  };
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setValidationErrors({});
      scrollToTop();
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Validate all required fields
    const allErrors: Record<string, string> = {};
    reviewQuestions.forEach((question) => {
      if (question.required && question.category === STEPS[currentStep]) {
        const answer = answers[question.id];
        if (
          answer === undefined ||
          answer === null ||
          answer === "" ||
          (Array.isArray(answer) && answer.length === 0)
        ) {
          allErrors[question.id] = "This field is required";
        }
      }
    });

    if (Object.keys(allErrors).length > 0) {
      setValidationErrors(allErrors);
      announceErrors(allErrors);
      return;
    }

    // Guard against rapid double-clicks / repeated Enter presses
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setAnnouncement("Submitting review, please wait.");
    setError(""); // Clear previous errors

    try {
      await submitReview(answers);
      //Redirect to thank you page
      router.push("/thank-you");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to submit review. Please try again.";
      setError(errorMessage);
      console.error("Error submitting review:", error);
      // Allow a new attempt after a failed request
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  // Authentication removed - users can submit reviews without logging in

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      spacing={2}
      alignItems="center"
      bgcolor="primary.main"
      sx={{ py: 6, overflow: "hidden", width: "100%" }}
    >
      {/* Screen reader announcements for conditional questions */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          // Own colors so the hidden text passes contrast on the dark blue form
          color: "#000",
          backgroundColor: "#fff",
        }}
      >
        {announcement}
      </div>

      {/* Urgent screen reader message for missing required answers.
          role="alert" interrupts other speech, so it is heard every time
          the user tries to continue without answering. */}
      <div
        id="required-error-message"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          color: "#000",
          backgroundColor: "#fff",
        }}
      >
        {errorAnnouncement}
      </div>

      <Container
        maxWidth="lg"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <IconButton
          onClick={handleCancel}
          aria-label="Close and cancel your review"
          sx={{
            color: "white",
            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" },
          }}
        >
          <CloseIcon />
        </IconButton>

        {/* Progress indicator */}
        <Box sx={{ color: "white", textAlign: "center", flex: 1 }}>
          <Typography variant="h4" component="h1">
            Write a Review
          </Typography>
          <Typography
            component="h2"
            ref={stepHeadingRef}
            tabIndex={-1}
            sx={{ mt: 1, fontWeight: 600 }}
          >
            Step {currentStep + 1} of {STEPS.length}
          </Typography>
        </Box>

        {/* Spacer for alignment */}
        <Box sx={{ width: 48 }} />
      </Container>

      {/* Visible error summary: lists each unanswered required question by
          name. Each item is a link that moves focus to that question.
          (Screen readers already hear the list through the live region above,
          so this box is not a live region itself, to avoid reading it twice.) */}
      {errorQuestions.length > 0 && (
        <Container maxWidth="lg" disableGutters>
          <Alert
            severity="error"
            role="region"
            aria-labelledby="error-summary-title"
            sx={{
              bgcolor: "white",
              color: "#000",
              border: "3px solid #b3261e",
              borderRadius: 4,
              width: "100%",
            }}
          >
            <Typography
              id="error-summary-title"
              component="h3"
              sx={{ fontWeight: 700, fontSize: "1.125rem", mb: 1 }}
            >
              {errorQuestions.length === 1
                ? "Please answer 1 required question before continuing:"
                : `Please answer ${errorQuestions.length} required questions before continuing:`}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {errorQuestions.map((q) => (
                <li key={q.id}>
                  <Link
                    component="button"
                    type="button"
                    onClick={() => focusQuestion(q.id)}
                    sx={{
                      fontSize: "1.0625rem",
                      color: "#b3261e",
                      fontWeight: 600,
                      textAlign: "left",
                      textDecorationColor: "#b3261e",
                    }}
                  >
                    {q.question}
                  </Link>
                </li>
              ))}
            </Box>
          </Alert>
        </Container>
      )}

      {/* Pre-survey note */}
      {currentStep === 0 && (
        <Container maxWidth="lg" disableGutters>
          <Alert
            severity="info"
            sx={{
              bgcolor: "white",
              borderRadius: 4,
              alignItems: "flex-start",
              width: "100%",
            }}
          >
            {/* Real heading elements so screen readers can jump between sections.
                Levels follow the page: h1 "Write a Review" > h2 "Step 1 of 4" > h3 > h4 */}
            <Typography
              variant="h6"
              component="h3"
              sx={{ fontWeight: 700, mb: 2 }}
            >
              Before you begin
            </Typography>
            <Typography sx={{ mb: 2, fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Thank you for sharing your experience! Honest reviews help future
              students make informed decisions.
            </Typography>
            <Typography sx={{ mb: 2.5, fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Please use respectful and appropriate language. We welcome open,
              candid feedback, but do not allow harassment, hate speech, or
              personal attacks.
            </Typography>
            <Typography
              component="h4"
              sx={{ mb: 2, fontSize: "1.0625rem", lineHeight: 1.6, fontWeight: 600 }}
            >
              What information is required?
            </Typography>
            <Typography sx={{ mb: 2.5, fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Only two pieces of information are required: which university you
              are reviewing and your relationship to that university. All other
              questions—including rating questions, your written experience, and
              demographic information—are completely optional.
            </Typography>
            <Typography
              component="h4"
              sx={{ mb: 2, fontSize: "1.0625rem", lineHeight: 1.6, fontWeight: 600 }}
            >
              How is your information used?
            </Typography>
            <Typography sx={{ fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Your review content (ratings and written feedback) will appear on
              the college profile pages to help other students. If you choose to
              share demographic information (age, race/ethnicity, disability
              identity, etc.), that information will also appear publicly with
              your review if you submit it. You can skip any demographic
              questions you prefer not to answer.
            </Typography>
          </Alert>
        </Container>
      )}

      {/* Render visible questions for the current step */}
      {visibleQuestions.map((question) => (
        <Container
          key={question.id}
          maxWidth="lg"
          sx={{
            bgcolor: "white",
            borderRadius: 4,
            pt: 3,
            px: { xs: 1.5, sm: 3 },
            // Text colors, sizes and star labels are styled in Question.tsx
          }}
        >
          <ReviewQuestion
            question={question}
            onChange={handleAnswerChange}
            value={answers[question.id]} //Empty or previous answer
            error={!!validationErrors[question.id]}
            errorMessage={validationErrors[question.id]}
          />
        </Container>
      ))}

      {/* Navigation buttons */}
      <Stack direction="row" spacing={2} sx={{ pt: 2 }}>
        {currentStep > 0 && (
          <IconButton
            onClick={handlePrevious}
            aria-label="Previous step"
            sx={{
              color: "white",
              bgcolor: "rgba(255, 255, 255, 0.1)",
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.2)" },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        )}

        {currentStep < STEPS.length - 1 ? (
          <IconButton
            onClick={handleNext}
            aria-label="Next step"
            // While questions are unanswered, the button itself also says
            // what's missing when it gets focus
            aria-describedby={
              errorAnnouncement ? "required-error-message" : undefined
            }
            sx={{
              color: "white",
              bgcolor: "rgba(255, 255, 255, 0.1)",
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.2)" },
            }}
          >
            <ArrowForwardIcon />
          </IconButton>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        )}
      </Stack>

      {/* Visible error message (announced by screen readers) */}
      {error && (
        <Alert severity="error" sx={{ mx: 2, mb: 2 }} aria-live="assertive">
          <Typography variant="body2">{error}</Typography>
        </Alert>
      )}
    </Stack>
  );
}

export default ReviewPage;
