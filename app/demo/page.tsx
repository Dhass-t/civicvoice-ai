import type { Metadata } from "next";
import { JudgeDemo } from "../../src/components/judge-demo";

export const metadata: Metadata = {
  title: "CivicVoice AI | Guided demonstration",
  description: "Review a fictional streetlight complaint and simulate its submission.",
};

export default function DemoPage() {
  return <JudgeDemo />;
}
