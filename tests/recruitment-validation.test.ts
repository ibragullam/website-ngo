import assert from "node:assert/strict";
import test from "node:test";

import {
  applicationFormSchema,
  applicationStatusSchema,
  candidateApplicationSchema,
  candidateRegistrationFormSchema,
  candidateRegistrationSchema,
  hrActionSchema,
  jobFormSchema,
} from "../src/features/recruitment/validation";

test("job postings require complete content and a real date-shaped deadline", () => {
  const valid = jobFormSchema.safeParse({
    title: "Community Program Manager",
    slug: "",
    department: "Programs",
    location: "Dar es Salaam",
    employmentType: "FULL_TIME",
    workplaceType: "HYBRID",
    summary: "Lead community-led programmes with regional teams.",
    description: "Coordinate the full programme cycle with local partners and staff.",
    responsibilities: "Plan activities, coach teams, and monitor delivery outcomes.",
    requirements: "Relevant experience working with communities and partners.",
    closingAt: "2026-12-20",
    status: "DRAFT",
  });
  assert.equal(valid.success, true);

  const invalidDate = jobFormSchema.safeParse({
    title: "Community Program Manager",
    slug: "",
    department: "Programs",
    location: "Dar es Salaam",
    employmentType: "FULL_TIME",
    workplaceType: "HYBRID",
    summary: "Lead community-led programmes with regional teams.",
    description: "Coordinate the full programme cycle with local partners and staff.",
    responsibilities: "Plan activities, coach teams, and monitor delivery outcomes.",
    requirements: "Relevant experience working with communities and partners.",
    closingAt: "next Friday",
    status: "DRAFT",
  });
  assert.equal(invalidDate.success, false);
});

test("application submissions normalize email and require consent", () => {
  const valid = applicationFormSchema.safeParse({
    candidateName: "  Asha Mushi  ",
    email: "  ASHA@example.org ",
    phone: "",
    coverLetter: "I am interested in this role because I have relevant experience.",
    consent: "accepted",
  });

  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.email, "asha@example.org");
    assert.equal(valid.data.candidateName, "Asha Mushi");
  }

  const withoutConsent = applicationFormSchema.safeParse({
    candidateName: "Asha Mushi",
    email: "asha@example.org",
    phone: "",
    coverLetter: "I am interested in this role because I have relevant experience.",
    consent: "no",
  });
  assert.equal(withoutConsent.success, false);
});

test("application stage updates require a UUID and a known stage", () => {
  assert.equal(
    applicationStatusSchema.safeParse({
      applicationId: "352a0f1d-91a6-438e-a210-dfd2408b58c1",
      status: "INTERVIEW",
      note: "Schedule a panel interview.",
    }).success,
    true
  );
  assert.equal(
    applicationStatusSchema.safeParse({
      applicationId: "not-an-id",
      status: "AUTO_REJECT",
      note: "",
    }).success,
    false
  );
});

test("candidate registration normalizes email and enforces a strong matching password", () => {
  const account = {
    fullName: "  Asha Mushi ",
    email: " ASHA@example.org ",
    phone: "",
    password: "A-long-password-123",
  };
  const valid = candidateRegistrationSchema.safeParse(account);
  assert.equal(valid.success, true);
  if (valid.success) assert.equal(valid.data.email, "asha@example.org");

  assert.equal(
    candidateRegistrationFormSchema.safeParse({
      ...account,
      confirmPassword: "A-long-password-123",
    }).success,
    true
  );
  assert.equal(
    candidateRegistrationFormSchema.safeParse({
      ...account,
      confirmPassword: "A-different-password",
    }).success,
    false
  );
});

test("candidate applications require a complete profile and a valid job UUID", () => {
  const valid = candidateApplicationSchema.safeParse({
    jobId: "352a0f1d-91a6-438e-a210-dfd2408b58c1",
    coverLetter: "I am interested in this role because I have relevant experience.",
    profile: {
    firstName:"Sample", middleName:"", lastName:"Applicant", email:"qa@example.org",
    phone:"+255 700 000 000", address:"Dar es Salaam, Tanzania", nationality:"Tanzanian",
    birthCountry:"Tanzania", birthDate:"1990-01-01", education:"Community development degree",
    employed:"yes", currentOrganisation:"Example", currentPosition:"Coordinator",
    currentFrom:"2022-01-01",currentTo:"Present",leaving:"",moreEducation:"",
    previousOrganisation:"Previous",previousPosition:"Officer",previousFrom:"2018-01-01",
    previousTo:"2021-12-31",responsibilities:"",experience:"",expectedSalary:"TZS 2000000",
    currentSalary:"TZS 1000000",benefits:"Health insurance",notice:"One month",
  },
    consent: "accepted",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    const noHistory = {
      previousOrganisation:"", previousPosition:"", previousFrom:"", previousTo:"", responsibilities:"",
    };
    for (const history of [noHistory, {...noHistory,previousFrom:"2018-01-01"},
      {...noHistory,previousTo:"2021-12-31"}, {...noHistory,previousPosition:"Officer"}]) {
      assert.ok(candidateApplicationSchema.safeParse({...valid.data,profile:{...valid.data.profile,...history}}).success);
    }
    const omitted = {...valid.data.profile,...Object.fromEntries(Object.keys(noHistory).map(k=>[k,undefined]))};
    assert.ok(candidateApplicationSchema.safeParse({...valid.data,profile:omitted}).success);
    for (const change of [{nationality:" "},{birthDate:"2020-02-31"},{employed:"",currentOrganisation:""},
      {previousTo:"2015-01-01"},{previousFrom:"",previousTo:"1980-01-01"},
      {previousFrom:"2020-02-31"},{currentPosition:""},{expectedSalary:""},{email:"wrong"},{notice:""}]) {
      assert.equal(candidateApplicationSchema.safeParse({...valid.data,profile:{...valid.data.profile,...change}}).success,false);
    }
    for (const value of [undefined, "stale"]) {
      const fields = ["currentOrganisation","currentPosition","currentFrom","currentTo","leaving"] as const;
      const profile = {...valid.data.profile,employed:"no",...Object.fromEntries(fields.map(k=>[k,value]))};
      const parsed = candidateApplicationSchema.parse({...valid.data,profile});
      for (const key of fields) assert.equal(parsed.profile?.[key],"");
    }
  }

  assert.equal(
    candidateApplicationSchema.safeParse({
      jobId: "invalid",
      coverLetter: "Too short.",
      answers: { interest: "", experience: "", salaryRange: "" },
      consent: "accepted",
    }).success,
    false
  );
});

test("HR approval links require a high-entropy token and a supported action", () => {
  assert.equal(
    hrActionSchema.safeParse({ token: "a".repeat(64), action: "approve" }).success,
    true
  );
  assert.equal(
    hrActionSchema.safeParse({ token: "short", action: "approve" }).success,
    false
  );
});

import { expectedRecommendation } from "../src/features/recruitment/validation";
import { GET, POST } from "../src/app/api/hr/action/route";

test("screening policy respects both score boundaries", () => {
  assert.deepEqual([0, 59, 60, 79, 80, 100].map(expectedRecommendation),
    ["REJECT", "REJECT", "REVIEW", "REVIEW", "SHORTLIST", "SHORTLIST"]);
});

test("HR links only display a confirmation form for valid input", async () => {
  const url = "https://example.test/api/hr/action";
  for (const action of ["approve", "reject"]) {
    const response = await GET(new Request(url + "?token=" + "a".repeat(64) + "&action=" + action));
    assert.match(await response.text(), /<form method="post" action="\/api\/hr\/action">/);
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  }
  assert.doesNotMatch(await (await GET(new Request(url))).text(), /<form/);
});

test("HR confirmation rejects foreign origins and incomplete forms", async () => {
  const url = "https://example.test/api/hr/action";
  const submit = (origin: string) => POST(new Request(url, {
    method: "POST", headers: { origin }, body: new URLSearchParams({ action: "approve" }),
  }));
  assert.equal((await submit("https://foreign.invalid")).status, 403);
  assert.equal((await submit(new URL(process.env.SITE_URL || url).origin)).status, 400);
});

test("resume import recognises labelled contact and education fields", async ()=>{
  const {extractProfile}=await import("../src/features/recruitment/resume-reader");
  const found=extractProfile("Sample Applicant\nEmail: test@example.org\nMobile: +255 700 000 000\nEducation: BSc\nAddress: Dar es Salaam");
  assert.equal(found.lastName,"Applicant");
  assert.equal(found.address,"Dar es Salaam");
  assert.equal(found.education,"BSc");
  assert.equal(found.phone,"+255 700 000 000");
});
