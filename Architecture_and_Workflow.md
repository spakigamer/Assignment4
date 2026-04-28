# Automated Micro-Influencer Outreach System

## 1. System Architecture Diagram

```mermaid
graph TD
    A[Brand Inputs] -->|Keyword, Category| B(Task 1: Real-Time Discovery Engine)
    B -->|Search Query: Keyword + 'India'| C[YouTube/Instagram Scraper API]
    C -->|Raw Video/Creator Data| D(Task 2 & 4: Content Analysis & Filtering)
    
    D -->|Context Signals| E[LLM Intelligence Layer - Gemini]
    E -->|Evaluate Fit| F(Task 5: Brand-Creator Fit Engine)
    
    F -->|Fit Score > Threshold| G(Task 3: Profile Enrichment Engine)
    G -->|Enriched Data: Followers, Niche, Segments| H(Task 6: Message Personalization)
    
    H -->|Dynamic Email & DM generation| I(Task 9: Collaboration Strategy Mapping)
    
    I -->|Outreach Payloads| J(Task 7: Outreach Automation Layer)
    J -->|Email| K[SendGrid SMTP]
    J -->|Instagram DM| L[Instagrapi / Apify]
```

## 2. Workflow Explanation Document (Pipeline Logic)

1. **Keyword Input & Real-Time Discovery**: The system takes runtime inputs (e.g., Brand Name, Category, Keyword, Offering). It executes a real-time programmatic search (using zero-cost open tools like `yt-search`) appending the region context (e.g., "India") to fetch recent, relevant content.
2. **Content Analysis & Filtering Layer**: We extract video transcripts, titles, and descriptions. Creators outside the target follower range (e.g., 5k-100k) or region are filtered out.
3. **LLM Intelligence (Gemini)**: The raw signals are passed to an LLM context window. The LLM acts as the intelligence core, understanding the *context* of the creator's recent content (not just bio keywords).
4. **Creator Segmentation & Enrichment**: The LLM automatically maps the creator into logical clusters (e.g., "Skincare educators") and estimates missing data like engagement rates based on view-to-subscriber ratios. Contact emails are extracted from bios/descriptions.
5. **Brand-Fit Matching**: The intelligence layer evaluates the brand's offering against the creator's recent content context, yielding a dynamic fit score (0-100).
6. **Personalization Engine**: Using the context and brand fit, highly personalized outreach messages (Email and DM) are generated, explicitly referencing the creator's niche and recent topics.
7. **Collaboration Strategy Mapping**: Based on the creator's segment, an optimal collaboration strategy (e.g., Product Trials, Affiliate Program) is recommended.

## 3. Sample Enriched Creator Output Format (JSON)

```json
{
  "name": "GlowWithNeha",
  "platform": "YouTube",
  "profileLink": "https://youtube.com/channel/example",
  "followerCount": "45,000",
  "engagementEstimate": "4.8%",
  "contentThemes": ["skincare routines", "affordable beauty", "dermatologist advice"],
  "nicheClassification": "Skincare",
  "segment": "Product review creators",
  "contactEmail": "collab@glowwithneha.in",
  "brandFitScore": 92,
  "collaborationStrategy": "product trials",
  "outreach": {
    "email": "Hi Neha, loved your recent video breaking down affordable skincare routines! Since your audience values effective and budget-friendly dermatologist advice, I think Glow & Lovely's new Vitamin C Serum would be a perfect fit for a product trial. It aligns beautifully with your focus on accessible skincare. Let me know if you're open to exploring a collaboration!",
    "dm": "Hi Neha! Loved your latest skincare routine breakdown. We'd love to send you our Vitamin C Serum for a product trial. Let's chat!"
  }
}
```

## 4. Sample Generated Outreach Messages

**Email Collaboration Pitch:**
> Hi Neha, loved your recent video breaking down affordable skincare routines! Since your audience values effective and budget-friendly dermatologist advice, I think Glow & Lovely's new Vitamin C Serum would be a perfect fit for a product trial. It aligns beautifully with your focus on accessible skincare. Let me know if you're open to exploring a collaboration!

**Instagram DM Outreach:**
> Hi Neha! Loved your latest skincare routine breakdown. We'd love to send you our Vitamin C Serum for a product trial. Let's chat!

## 5. Automation Execution Explanation

To programmatically execute outreach at scale:

1. **Email Automation**:
   - We will utilize **SendGrid's Free Tier** (or Gmail SMTP via Nodemailer). 
   - A Node.js CRON job or webhook will pull the enriched JSON payloads. 
   - We map `contactEmail`, `outreach.email`, and `name` to a transactional email template. 
   - The system dispatches the email, utilizing open-tracking and link-tracking to gauge creator interest.

2. **Instagram DM Automation**:
   - Since official Meta APIs heavily restrict unsolicited DMs, we will use an open tool like **Instagrapi** (Python wrapper) or an **Apify Workflow**.
   - The generated `outreach.dm` text and target Instagram handle will be pushed to a message queue (e.g., Redis / BullMQ).
   - A background worker running the Instagrapi client logs in via a brand proxy account, navigates to the creator's profile, and programmatically sends the DM payload. Random delays (jitter) are introduced to prevent rate limiting.
