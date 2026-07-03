import type { GameFaq } from "@/types/game";

type GameFAQProps = {
  faqs: GameFaq[];
};

export function GameFAQ({ faqs }: GameFAQProps) {
  return (
    <div className="faq-list">
      {faqs.map((item) => (
        <details key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
