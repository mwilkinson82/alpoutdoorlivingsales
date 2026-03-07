interface Chapter {
  time: string;
  title: string;
}

interface LessonMeta {
  summary: string;
  chapters: Chapter[];
}

const LESSON_CONTENT: Record<string, LessonMeta> = {
  // Module 1: The Professional Sales Baseline
  "59cd2e74-e3a7-4a0e-bfcc-3ddf5ef73c0f": {
    summary:
      "In this video, I aim to redefine your understanding of sales, particularly for outdoor living contractors. Sales is not about personality; it's a professional discipline that requires a systematic approach to succeed and grow your business. I emphasize the importance of authority and control in the sales process, urging you to present yourself as a professional, not just a quote machine. I want you to shift your mindset from chasing bids to leading the sales process, ensuring you protect your margins and close deals effectively. As we move forward, I will teach you the strategies necessary to elevate your sales game.",
    chapters: [
      { time: "00:00", title: "Course Introduction" },
      { time: "01:52", title: "Sales Misconceptions" },
      { time: "04:18", title: "Curating Projects" },
      { time: "06:43", title: "Differentiation Strategies" },
      { time: "09:13", title: "Silence in Sales" },
      { time: "10:57", title: "Discretionary Purchases" },
      { time: "17:46", title: "Controlling the Process" },
    ],
  },
  // Module 2: Why Most Outdoor Living Contractors Lose Control
  "3fe76beb-9ffd-4586-a025-75a25fed9f17": {
    summary:
      "In this module, I discuss why most outdoor living contractors struggle with sales and lose control during the process. Traditional sales training often caters to those who thrive on conflict and high-pressure tactics, which is not the norm for most contractors coming from the field. I emphasize that selling high-ticket, discretionary projects requires building trust and authority rather than applying pressure for immediate decisions. I urge you to rethink your approach to sales as a sequence of decisions rather than a single close, and to focus on curating the process to lead prospects to a confident yes. Take this opportunity to reflect on your current sales strategies and be prepared to implement a more effective system.",
    chapters: [
      { time: "00:00", title: "Introduction to Module 2" },
      { time: "02:01", title: "Thought Experiment on Training" },
      { time: "04:01", title: "Discretionary Nature of Sales" },
      { time: "06:13", title: "Objections as Fear Responses" },
      { time: "09:13", title: "Sequence of Decisions" },
      { time: "11:28", title: "Professional Sales Approach" },
    ],
  },
  // Module 3: The Decision Architecture Framework
  "d7f4330c-2e7a-41ba-8c69-a6f2cd712122": {
    summary:
      "In this module, I dive into the Decision Architecture Framework, emphasizing the importance of guiding prospects through a predictable decision ladder before they sign a contract. Each rung represents a micro-decision, and we must ensure they trust us, understand the vision, feel comfortable with the budget, agree on the timeline, and have clarity on the scope. I stress that objections are signs we're moving too fast and need to stabilize the conversation. My goal is to help you focus on the next logical decision rather than rushing to close the deal. Remember, every small yes builds momentum towards a successful commitment.",
    chapters: [
      { time: "00:00", title: "Decision Architecture Framework Overview" },
      { time: "01:44", title: "Establishing Trust and Authority" },
      { time: "03:53", title: "Key Micro-Decisions Explained" },
      { time: "06:33", title: "Avoiding Fear and Discounts" },
      { time: "09:41", title: "Framework for Guiding Decisions" },
    ],
  },
  // Module 4: Authority Pre-Framing and First Visit Control
  "3ab71c9f-9387-4db6-9e05-16947011a3ee": {
    summary:
      "In this video, I discuss the critical importance of establishing authority and control during the first visit with potential clients, emphasizing that most contractors lose control within the first five minutes. I outline a proper opening strategy, which includes walking in empty-handed and engaging in casual conversation for five minutes to build rapport before diving into discovery questions. I also introduce the concept of investment tiers to help set pricing expectations without giving a specific number on the spot. Remember, the goal is clarity on scope and fit, not just to provide a price. I encourage you to implement these strategies in your next client meeting to enhance your authority and improve your closing rates.",
    chapters: [
      { time: "00:00", title: "Introduction to Authority Pre-framing" },
      { time: "02:13", title: "Building Rapport" },
      { time: "04:14", title: "Discovery Questions" },
      { time: "06:24", title: "Understanding Past Experiences" },
      { time: "08:04", title: "Decision-Making Involvement" },
      { time: "10:09", title: "Build Slot Authority" },
      { time: "15:48", title: "Setting Budget Ranges" },
      { time: "21:24", title: "Review Appointment Process" },
      { time: "25:07", title: "Presenting Proposals Contextually" },
    ],
  },
  // Module 5: Objections, Authority, and Controlling the Next Decision
  "7571c963-fa95-4b1c-8f4c-01a420b2d81d": {
    summary:
      "In this video, I dive into the critical topic of handling objections in sales, emphasizing that an objection is not a rejection but rather an unstable decision that needs clarity. I outline a three-step objection control formula: identify the nature of the objection, determine the specific instability, and guide the client to the next logical decision. I provide examples, such as addressing pricing concerns by framing the options as either scaling back the scope or increasing the budget. I also stress the importance of maintaining authority and not discounting prices, as this undermines trust. I encourage you to implement these strategies in your sales conversations to effectively control the decision-making process.",
    chapters: [
      { time: "00:00", title: "Introduction to Objections" },
      { time: "01:40", title: "Handling Price Objections" },
      { time: "03:38", title: "Using Realtor Analogy" },
      { time: "07:06", title: "Addressing 'Think About It'" },
      { time: "09:11", title: "Controlling Decision Process" },
      { time: "11:58", title: "Aligning on Next Meeting" },
      { time: "20:18", title: "Responding to Price Reduction" },
      { time: "22:35", title: "Maintaining Profit Margins" },
      { time: "25:32", title: "Concluding Thoughts on Authority" },
    ],
  },
  // Module 6: The Controlled Exit Protocol and Gap Authority
  "f8b07ec7-0e8e-4146-b1b5-5386061c1ae8": {
    summary:
      "In this module, I dive into the Controlled Exit Protocol and the importance of avoiding drift in deals. We discuss the structure of a proposal, emphasizing that the proposal is not the close, but rather the meeting is the close, and we must secure a next decision. I outline the critical 48 to 72-hour reconvene window to maintain momentum and address any fears that may arise if the reconvene is missed. I also share strategies for reinforcing authority, familiarity, and trust during the gap between the proposal and the reconvene, including sending case studies and project videos. The key takeaway is to avoid just checking in; instead, provide value to keep the deal moving forward.",
    chapters: [
      { time: "00:00", title: "Controlled Exit Protocol Overview" },
      { time: "02:04", title: "Handling Objections Effectively" },
      { time: "04:02", title: "Scheduling the Reconvene" },
      { time: "06:33", title: "Understanding the Gap" },
    ],
  },
  // Module 7: The Professional Operator Standard
  "d2259685-dda5-4812-a0b8-24b2b57c5232": {
    summary:
      "In this module, I emphasize the importance of operating from a professional standard rather than relying on techniques or hope. We're focusing on a system that ensures repeatability and predictability in our sales process, which leads to higher margins and better client relationships. The Professional Operator Standard is about showing up with authority, guiding decisions deliberately, and creating an experience that separates you from every other contractor in the market.",
    chapters: [],
  },
};

interface LessonContentProps {
  lessonId: string;
}

export function LessonContent({ lessonId }: LessonContentProps) {
  const meta = LESSON_CONTENT[lessonId];
  if (!meta) return null;

  return (
    <div className="mt-6 space-y-5">
      {/* Summary */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Summary
        </h3>
        <p className="text-sm text-foreground/80 leading-relaxed">
          {meta.summary}
        </p>
      </div>

      {/* Chapters */}
      {meta.chapters.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Chapters
          </h3>
          <div className="rounded-lg border border-border bg-card/50 divide-y divide-border">
            {meta.chapters.map((ch, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-2.5 text-sm"
              >
                <span className="font-mono text-xs text-primary shrink-0 w-12">
                  {ch.time}
                </span>
                <span className="text-foreground/90">{ch.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
