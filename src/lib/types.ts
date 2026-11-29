// Row shapes as returned by Supabase (snake_case, matching the SQL migrations).

export type AppRole = "super_admin" | "parent" | "family" | "posterity" | "professional";
export type Subject = "rich" | "diana" | "both" | "household";
export type Source = "app" | "riana" | "import";
export type AccessLevel = "none" | "read" | "write";

export const SECTIONS = [
  "urgent_questions", "calendar", "contacts", "health_diana", "health_rich",
  "properties", "accounts", "bills", "insurance", "taxes", "legal",
  "final_wishes", "digital_accounts", "household", "next_steps",
  "family_history", "notify", "admin",
] as const;
export type Section = (typeof SECTIONS)[number];

export type QuestionStatus = "open" | "asked" | "partly_answered" | "answered" | "closed";
export type UrgentQuestion = {
  id: string;
  question: string;
  topic: Section | null;
  asked_of: Subject;
  owner_name: string | null;
  priority: "high" | "normal";
  status: QuestionStatus;
  answer: string | null;
  answered_by: Subject | null;
  answered_at: string | null;
  due_on: string | null;
  sort_order: number;
  source: Source;
  updated_at: string;
};

export type CalendarEvent = {
  id: string;
  section: Section;
  title: string;
  kind: "appointment" | "deadline" | "renewal" | "family" | "other";
  about: Subject;
  starts_at: string;
  all_day: boolean;
  location: string | null;
  driver: string | null;
  notes: string | null;
  source: Source;
};

export type LegalStatus = "not_started" | "drafted" | "signed" | "recorded" | "superseded";
export type LegalDocument = {
  id: string;
  doc_type: string;
  title: string;
  principal: Subject;
  status: LegalStatus;
  needs_recording: boolean;
  prepared_by: string | null;
  drafted_on: string | null;
  signed_on: string | null;
  recorded_on: string | null;
  original_location: string | null;
  open_issue: string | null;
  notes: string | null;
  sort_order: number;
  source: Source;
  updated_at: string;
};

export type ContactMethod = "phone" | "text" | "email" | "mail" | "in_person";
export type ContactGroup = {
  id: string;
  name: string;
  kind: "family" | "friends" | "church" | "club" | "neighbors" | "military" | "professional" | "other";
  description: string | null;
};
export type Person = {
  id: string;
  full_name: string;
  relationship: string | null;
  connected_to: Subject;
  email: string | null;
  phone: string | null;
  city: string | null;
  region: string | null;
  closeness: number | null;
  last_contact_on: string | null;
  preferred_method: ContactMethod | null;
  notify_first: boolean;
  confirmed: boolean;
  notes: string | null;
  group_ids: string[];
  /** Birthday: month and day together, year optional. Absent until migration 20261115000025 is applied. */
  birth_month?: number | null;
  birth_day?: number | null;
  birth_year?: number | null;
};

export type NotificationList = {
  id: string;
  name: string;
  purpose: "funeral" | "hospitalization" | "news" | "other";
  description: string | null;
  members: { person_id: string; wave: 1 | 2 | 3 }[];
};

export type RecipientStatus = "not_sent" | "sent" | "replied" | "attending" | "not_attending";
export type NotificationCampaign = {
  id: string;
  list_id: string;
  title: string;
  message: string;
  status: "draft" | "awaiting_approval" | "approved" | "sending" | "sent" | "cancelled";
  requested_by_name: string | null;
  approved_by_name: string | null;
  recipients: { person_id: string; status: RecipientStatus; contacted_by: string | null; note: string | null }[];
};

export type Bill = {
  id: string;
  payee: string;
  category: string | null;
  amount: number | null;
  frequency: string;
  next_due_on: string | null;
  autopay: boolean;
  status: "upcoming" | "paid" | "failed" | "overdue";
  last_paid_on?: string | null;
  property_id?: string | null;
  notes: string | null;
  source: Source;
};

export type LabResult = {
  id: string;
  patient: "rich" | "diana";
  test_name: string;
  value: number;
  unit: string | null;
  ref_low: number | null;
  ref_high: number | null;
  flag: "high" | "low" | "normal";
  taken_on: string;
  source: Source;
};

export type FinalWish = {
  id: string;
  person: "rich" | "diana" | "both";
  topic: string;
  wish: string;
  confirmed: boolean;
  /** A person to call about this wish (memorial park, funeral home). */
  contact_person_id: string | null;
  /** Specifics kept with the wish (plot numbers, contract reference). */
  detail: string | null;
};

/** A link to an album that lives elsewhere (Google Photos share link). Saved as a reference only. */
export type Journal = {
  id: string;
  title: string;
  url: string;
  author: Subject;
  kind: "blog" | "google_doc" | "drive_folder" | "scan" | "other";
  period: string | null;
  note: string | null;
  added_by_name: string | null;
  source: Source;
  created_at: string;
};

/** One physical journal, read page by page. */
export type JournalVolume = {
  id: string; slug: string; title: string; author: Subject; period: string | null;
  intro: string | null; source_note: string | null; drive_folder: string | null; sort: number;
};
/** One photographed page of a journal volume with its transcription. */
export type JournalPage = {
  id: string; volume_id: string; seq: number; file_name: string; drive_file_id: string | null; clean_path: string | null;
  date_written: string | null; entry_date: string | null; text_written: string | null; text_reading: string | null;
  people: string[]; places: string[]; summary: string | null; confidence: "high" | "medium" | "low" | null; notes: string | null; reviewed: boolean;
};

export type CollectionCategory = "book" | "photos" | "imemories" | "digital_history" | "love_letter" | "interview" | "ancestor" | "other";
export type CollectionItem = {
  id: string;
  category: CollectionCategory;
  title: string;
  owner: Subject;
  url: string | null;
  location: string | null;
  period: string | null;
  note: string | null;
  /** Ancestors page: whose keepsake this is, by full name. Absent until migration 20261115000026 is applied. */
  person?: string | null;
  added_by_name: string | null;
  source: Source;
  created_at: string;
};

export type AssetPhoto = {
  id: string;
  asset_kind: "property" | "vehicle";
  asset_id: string;
  url: string;
  caption: string | null;
  taken_on: string | null;
  added_by_name: string | null;
  source: Source;
  created_at: string;
};

export type SafeItem = {
  id: string;
  safe_name: string;
  category: "document" | "cash" | "keys" | "jewelry" | "media" | "other";
  name: string;
  detail: string | null;
  confirmed_on: string | null;
  added_by_name: string | null;
  source: Source;
  created_at: string;
};

export type SharedAlbum = {
  id: string;
  title: string;
  url: string;
  provider: "google_photos" | "icloud" | "other";
  note: string | null;
  added_by_name: string | null;
  source: Source;
  created_at: string;
};

export type RianaUpdate = {
  id: string;
  kind: string;
  summary: string;
  received_at: string;
  review_status: "pending" | "approved" | "rejected";
  /** Set by the agent that sent it, so a retry is recognized as the same update. */
  external_ref?: string | null;
  /** What approval would create (shown in the inbox before anyone approves). */
  payload?: Record<string, unknown>;
};

/** An agent key for the Riana endpoints (hash never leaves the database). */
export type RianaKey = {
  id: string;
  label: string;
  created_at: string;
  last_used_at: string | null;
  use_count: number;
  revoked_at: string | null;
  read_sections: Section[];
};

export type AuditEntry = {
  id: number;
  at: string;
  actor_name: string;
  action: string;
  section: Section | null;
  entity: string | null;
  via: Source;
  summary: string;
};

export type Loan = {
  id: string;
  direction: "owed_to_estate" | "owed_by_estate";
  counterparty: string;
  property_id?: string | null;
  balance_note?: string | null;
  term_months?: number | null;
  monthly_payment?: number | null;
  first_payment_on?: string | null;
  legal_document_id?: string | null;
  imported_file_id?: string | null;
  advance_on_inheritance?: "yes" | "no" | "undecided" | null;
  principal: number | null;
  rate_pct: number | null;
  status: "proposed" | "unclassified" | "active" | "paid_off" | "forgiven";
  note_signed: boolean;
  lender?: string | null;
  purpose?: string | null;
  appraisal_on?: string | null;
  appraisal_value?: number | null;
  appraisal_source?: string | null;
  gift_or_loan?: "gift" | "loan" | "undecided" | null;
  started_on?: string | null;
};

export type LoanPayment = {
  id: string;
  loan_id: string;
  paid_on: string;
  amount: number;
  kind: "payment" | "interest_only" | "principal_only" | "forgiveness" | "adjustment";
  note: string | null;
};

export type Provider = {
  id: string;
  patient: "rich" | "diana";
  name: string;
  specialty: string | null;
  practice: string | null;
  phone: string | null;
  portal_name: string | null;
  is_va: boolean;
  notes: string | null;
  /** false = former provider (kept for history). Missing on databases without the column. */
  is_current?: boolean;
};

export type Medication = {
  id: string;
  patient: "rich" | "diana";
  name: string;
  dose: string | null;
  schedule: string | null;
  purpose: string | null;
  prescriber_id: string | null;
  started_on: string | null;
  stopped_on: string | null;
  active: boolean;
  notes: string | null;
  frequency_kind: "daily" | "prn" | "weekly" | "other";
  prn_for: string | null;
  max_per_day: string | null;
  source_document: string | null;
  source_file_id: string | null;
  source_date: string | null;
  source: Source;
};

export type HealthCondition = {
  id: string;
  patient: "rich" | "diana";
  kind: "condition" | "allergy" | "sensitivity" | "coverage";
  name: string;
  detail: string | null;
  since: string | null;
  reaction: string | null;
  severity: "mild" | "moderate" | "severe" | "life_threatening" | null;
  status: "active" | "resolved" | "monitoring";
  source_document: string | null;
  source_file_id: string | null;
  source_date: string | null;
};

export type VisitNote = {
  id: string;
  patient: "rich" | "diana";
  visit_on: string;
  provider_id: string | null;
  summary: string;
  follow_up: string | null;
  author_name: string | null;
  source: Source;
  created_at: string;
};

export type VaClaim = {
  id: string;
  kind: "claim" | "appeal" | "cp_exam" | "rating_decision" | "letter" | "evidence" | "note";
  title: string;
  status: string;
  filed_on: string | null;
  decided_on: string | null;
  event_on: string | null;
  rating_pct: number | null;
  next_step: string | null;
  summary: string | null;
  notes: string | null;
  imported_file_id: string | null;
  source: Source;
};

export type Account = {
  id: string;
  institution: string;
  kind: "checking" | "savings" | "brokerage" | "retirement" | "credit_card" | "loan" | "other";
  purpose: string | null;
  last4: string | null;
  held_by: Subject;
  beneficiary_notes: string | null;
  notes: string | null;
  source: Source;
  /** Last-known balance (credit cards: amount owed). Missing until the financial-statement migration is applied. */
  balance?: number | null;
  balance_as_of?: string | null;
};

export type Property = {
  id: string;
  name: string;
  kind: "residence" | "rental" | "land" | "other";
  address: string | null;
  held_by: string | null;
  succession_plan: string | null;
  manager_person_id: string | null;
  hoa_name: string | null;
  notes: string | null;
  source: Source;
  estimated_value?: number | null;
  valuation_on?: string | null;
  valuation_source?: string | null;
};

export type IncomeSource = {
  id: string;
  name: string;
  owner: Subject;
  amount_monthly: number | null;
  kind: "pension" | "social_security" | "va" | "rental" | "annuity" | "loan_repayment" | "other";
  taxable: boolean | null;
  survivor_note: string | null;
  note: string | null;
  source: Source;
};

export type InsurancePolicy = {
  id: string;
  kind: "auto" | "home" | "classic_car" | "umbrella" | "medicare" | "supplemental" | "champva" | "life" | "landlord" | "other";
  carrier: string;
  insured: Subject;
  policy_last4: string | null;
  premium: number | null;
  renews_on: string | null;
  agent_person_id: string | null;
  notes: string | null;
  source: Source;
};

export type TaxRecord = {
  id: string;
  tax_year: number;
  kind: "federal" | "state" | "property" | "exemption" | "other";
  preparer: string | null;
  status: string;
  filed_on: string | null;
  notes: string | null;
  amended: boolean;
  amended_form: string | null;
  ssn_last4_rich: string | null;
  ssn_last4_diana: string | null;
  refund_bank_last4: string | null;
  cpa_person_id: string | null;
  imported_file_id: string | null;
  drive_link: string | null;
  source: Source;
};

export type TaxSourceItem = {
  id: string;
  tax_year: number;
  label: string;
  provider: string | null;
  where_to_find: string | null;
  portal_url: string | null;
  vault_item: string | null;
  received: boolean;
  received_on: string | null;
  notes: string | null;
};

export type DigitalAccount = {
  id: string;
  service: string;
  website: string | null;
  owner: Subject;
  category: string | null;
  purpose: string | null;
  vault_name: string;
  vault_item: string | null;
  status: "found" | "to_find";
  after_death: string | null;
  notes: string | null;
  source: Source;
};

export type HouseholdItem = {
  id: string;
  kind: "pet" | "vehicle" | "heirloom" | "service" | "other";
  name: string;
  details: string | null;
  source: Source;
};

export type EstatePlanVersion = {
  id: string;
  version_no: number;
  title: string;
  plan_date: string;
  status: "draft" | "current" | "superseded";
  source_docs: string[];
  summary: string | null;
};

export type EstateProvision = {
  id: string;
  plan_version_id: string;
  category: "asset" | "role" | "term";
  subject: string;
  planned: string;
  legal_document_id: string | null;
  sort_order: number;
  notes: string | null;
};

export type PlanConflict = {
  id: string;
  plan_version_id: string | null;
  provision_id: string | null;
  title: string;
  detail: string | null;
  owner_name: string | null;
  status: "open" | "with_attorney" | "decided" | "resolved";
  resolution: string | null;
  due_on: string | null;
  sort_order: number;
};

export type Vehicle = {
  id: string;
  year: number | null;
  make: string;
  model: string | null;
  nickname: string | null;
  engine: string | null;
  vin_last4: string | null;
  estimated_value: number | null;
  valuation_on: string | null;
  valuation_source: string | null;
  title_location: string | null;
  owner: Subject;
  insurance_policy_id: string | null;
  estate_provision_id: string | null;
  specs_file_id: string | null;
  notes: string | null;
  source: Source;
};

export type VehicleImprovement = {
  id: string;
  vehicle_id: string;
  done_on: string | null;
  done_on_approx: string | null;
  description: string;
  cost: number | null;
  vendor: string | null;
  imported_file_id: string | null;
  source: Source;
};

export type MediaItem = {
  id: string;
  kind: "photo" | "video" | "audio_story" | "video_story";
  title: string | null;
  caption: string | null;
  story: string | null;
  taken_on: string | null;
  decade: number | null;
  event_name: string | null;
  people_tags: string[];
  category: "memory" | "church" | "music" | "event" | "document" | "other" | null;
  imported_file_id: string | null;
  poster_file_id: string | null;
  duration_seconds: number | null;
  mime_type: string | null;
  transcript: string | null;
  recorded_by: string | null;
  review_status: "pending" | "approved" | "rejected";
  source: Source;
};

export type Playlist = { id: string; slug: string; title: string; description: string | null; track_ids: string[] };

export type TributePage = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  intro: string | null;
  obituary: string | null;
  service: { when?: string; where?: string; address?: string; notes?: string; livestream_url?: string };
  status: "draft" | "published" | "unpublished";
  share_token: string | null;
  published_at: string | null;
  shared_list_ids: string[];
};

export type TributeBlock = {
  id: string;
  page_id: string;
  position: number;
  kind: "heading" | "text" | "media" | "gallery" | "story" | "service";
  text: string | null;
  media_item_id: string | null;
  media_item_ids: string[];
};

/** An item for the next estate-planning meeting with Rich and Diana: a question, a document to review, or a note. */
export type AgendaItem = {
  id: string;
  kind: "question" | "document" | "note";
  text: string;
  detail: string | null;
  file_id: string | null;
  question_id: string | null;
  status: "open" | "discussed" | "resolved";
  outcome: string | null;
  sort_order: number;
  added_by_name: string | null;
  created_at: string;
};

/** Ask Riana: one family message in the home-page chat and, once she replies, her answer. */
export type RianaAsker = "rich" | "diana" | "karmel" | "heather";
export type RianaQuestion = {
  id: string;
  /** Short number for people and email subjects (Q-1042). */
  public_id: number;
  intent: "question" | "teach";
  channel: "web" | "sms" | "email";
  asker: RianaAsker;
  on_behalf_of: "rich" | "diana" | null;
  body: string;
  status: "waiting" | "answered";
  answer: string | null;
  created_at: string;
  answered_at: string | null;
};
