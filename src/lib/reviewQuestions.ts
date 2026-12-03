import { Question } from "@/types/review_qa";

/**
 * NEW Review form questions (5 steps - steps 2, 3, 4 consolidated)
 * Step 1: University and Role
 * Step 2: Overall Ratings, Written Experience, Topics (consolidated)
 * Step 3: Category Ratings
 * Step 4: Reviewer Context (optional)
 */
export const reviewQuestions: Question[] = [
  // ====== STEP 1: University and Role ======
  {
    id: "college_slug",
    category: "Step 1",
    type: "school-select",
    question: "Which university are you reviewing?",
    required: true,
  },
  {
    id: "relationship_to_university",
    category: "Step 1",
    type: "select",
    question: "What is your relationship to this university?",
    options: [
      "Current student",
      "Former student / Alumni",
      "Faculty",
      "Staff",
      "Other",
    ],
    required: true,
  },
  {
    id: "attendance_years",
    category: "Step 1",
    type: "date-range",
    question: "What years did you attend or work at this university?",
    required: false,
  },

  // ====== STEP 2: Overall Rating, Experience, Topics (Consolidated) ======
  {
    id: "accessibility_rating",
    category: "Step 2",
    type: "star-rating",
    question:
      "How would you rate the overall accessibility of this university? Rate from 1 star (low) to 5 stars (high).",
    required: false,
  },
  {
    id: "safety_rating",
    category: "Step 2",
    type: "star-rating",
    question:
      "How safe do you feel on this campus? Rate from 1 star (low) to 5 stars (high).",
    required: false,
  },
  {
    id: "inclusivity_rating",
    category: "Step 2",
    type: "star-rating",
    question:
      "How inclusive do you feel this university is? Rate from 1 star (low) to 5 stars (high).",
    required: false,
  },

  {
    id: "experience_text",
    category: "Step 2",
    type: "text",
    question:
      "What would you want another student to know about your experience at this university?",
    subtext:
      "Consider mentioning what worked well, what barriers you encountered, and what you wish had been different.",
    multiline: true,
    placeholder: "Share your experience here...",
    required: false,
  },

  {
    id: "topics",
    category: "Step 2",
    type: "multi-select",
    question: "What does your review discuss?",
    subtext: "Select all topics that apply to your review",
    options: [
      "Disability services",
      "Physical accessibility",
      "Housing",
      "Transportation",
      "LGBTQ+ inclusion",
      "Safety",
      "Academic accommodations",
      "Campus culture",
    ],
    required: false,
  },

  // ====== STEP 3: Category Ratings ======
  {
    id: "disability_services_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Disability Services from 1 star (low) to 5 stars (high)",
    subtext:
      "Support and accommodations provided for students with disabilities.",
  },
  {
    id: "academic_accomodations_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Academic Accommodations from 1 star (low) to 5 stars (high)",
    subtext:
      "Accommodations for class attendance, testing, and coursework.",
  },
  {
    id: "physical_accessibility_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Physical Accessibility from 1 star (low) to 5 stars (high)",
    subtext:
      "Accessible buildings, ramps, elevators, and campus layout.",
  },
  {
    id: "accessible_housing_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Accessible Housing from 1 star (low) to 5 stars (high)",
    subtext:
      "Housing options for students with accessibility needs.",
  },
  {
    id: "transportation_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Transportation from 1 star (low) to 5 stars (high)",
    subtext:
      "Campus shuttle, parking, or public transit accessibility.",
  },
  {
    id: "digital_accessibility_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Digital Accessibility from 1 star (low) to 5 stars (high)",
    subtext:
      "Accessibility of websites, learning platforms, and course materials.",
  },
  {
    id: "lgbtq_inclusion_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate LGBTQ+ Inclusion from 1 star (low) to 5 stars (high)",
    subtext:
      "Support and inclusivity for LGBTQ+ students.",
  },
  {
    id: "racial_cultural_inclusion_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Racial and Cultural Inclusion from 1 star (low) to 5 stars (high)",
    subtext:
      "Inclusivity for students of color and from different cultures.",
  },
  {
    id: "religious_tolerance_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Religious Tolerance from 1 star (low) to 5 stars (high)",
    subtext:
      "Support for students of different faith backgrounds.",
  },
  {
    id: "campus_diversity_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Campus Diversity from 1 star (low) to 5 stars (high)",
    subtext:
      "Overall diversity of student body and campus community.",
  },
  {
    id: "peer_support_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Peer Support from 1 star (low) to 5 stars (high)",
    subtext:
      "Support from other students and community on campus.",
  },
  {
    id: "liberal_climate_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Liberal Climate from 1 star (low) to 5 stars (high)",
    subtext:
      "Openness to diverse perspectives and free expression.",
  },

  // ====== STEP 4: Reviewer Context (All Optional) ======
  {
    id: "age_category",
    category: "Step 4",
    type: "select",
    question: "Age (optional)",
    subtext:
      "This information is optional and will appear publicly with your review if shared",
    options: ["18-25", "26-35", "36-50", "50+"],
  },
  {
    id: "race_ethnicity",
    category: "Step 4",
    type: "select",
    question: "Race/Ethnicity (optional)",
    subtext:
      "This information is optional and will appear publicly with your review if shared",
    options: [
      "White",
      "Black / African American",
      "Hispanic / Latino",
      "Asian",
      "Native American / Alaska Native",
      "Native Hawaiian / Pacific Islander",
      "Middle Eastern / North African",
      "Mixed race / Multiracial",
      "Other",
    ],
  },
  {
    id: "race_ethnicity_text",
    category: "Step 4",
    type: "text",
    question: "If none of the race/ethnicity options above describe you, feel free to self-describe here. (Optional)",
    placeholder: "Enter additional details...",
  },
  {
    id: "first_generation_student",
    category: "Step 4",
    type: "yes-no",
    question: "Are you a first-generation college student? (optional)",
    subtext:
      "This information is optional and will appear publicly with your review if shared",
  },
  {
    id: "disability_identity",
    category: "Step 4",
    type: "text",
    question: "Disability identity (optional)",
    subtext:
      "This information is optional and will appear publicly with your review if shared",
    placeholder: "e.g., Deaf, blind, mobility disability, ADHD, etc.",
  },
  {
    id: "lgbtq_identity",
    category: "Step 4",
    type: "text",
    question: "LGBTQ+ identity (optional)",
    subtext:
      "This information is optional and will appear publicly with your review if shared",
    placeholder: "e.g., She/her, bisexual; He/him, gay; etc.",
  },
];
