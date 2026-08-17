import { useState } from "react";
import "./FAQSection.css";

const FAQS = [
  {
    q: "How do I register for the celebration?",
    a: "Pick your role — Alumni, Student, Faculty, or Ex-Faculty — on the homepage, fill in your details along with your role-specific ID, and submit. You'll be able to track your status on your dashboard right after.",
  },
  {
    q: "Why do I need to submit a Student/Faculty ID and date of birth?",
    a: "We don't have a live connection to DIU's official student records, so this lets our admin team manually confirm you're a genuine member of the DIU community before approving your registration.",
  },
  {
    q: "What happens right after I register?",
    a: "Your account shows an 'awaiting approval' status while an admin reviews your submitted ID details. Once approved, you can move on to payment.",
  },
  {
    q: "What payment methods are accepted?",
    a: "bKash, Nagad, Rocket, and Cash. Every payment, regardless of method, is manually checked and verified by an admin before it's marked complete.",
  },
  {
    q: "How long does approval and payment verification take?",
    a: "Our organizing team reviews submissions regularly. Keep an eye on your dashboard — your status updates automatically the moment it's approved or verified.",
  },
  {
    q: "Is the Silver Jubilee Concert included, or do I need a separate ticket?",
    a: "It's included in your registration. Once your payment is verified, the concert appears in Your Events and you simply join it — no separate ticket needed.",
  },
  {
    q: "Can I change my mind about an event after joining?",
    a: "Yes — you can join or cancel your participation in any event any time before that event's date. Once the date arrives, participation locks.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="faq-section" id="faq">
      <div className="faq-container">
        <p className="faq-eyebrow">Got Questions?</p>
        <h2 className="faq-heading">Frequently Asked Questions</h2>

        <div className="faq-list">
          {FAQS.map((item, i) => (
            <div
              className={`faq-item ${openIndex === i ? "faq-item--open" : ""}`}
              key={item.q}
            >
              <button
                className="faq-question"
                onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                aria-expanded={openIndex === i}
              >
                <span>{item.q}</span>
                <span className="faq-icon">{openIndex === i ? "−" : "+"}</span>
              </button>
              {openIndex === i && <p className="faq-answer">{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
