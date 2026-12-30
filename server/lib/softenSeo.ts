const REPLACEMENTS: Array<[RegExp, string]> = [
  [/When ["']I Didn't Know["'] Becomes a Felony/gi, "What a Security Leader Can Show After an Incident"],
  [/When Ignorance Becomes a Felony/gi, "What Evidence Can Still Be Checked After an Incident"],
  [/Your CISO Could Go to Jail\. Here's Why Your Compliance Program Won't Save Them\./gi, "Personal reporting duties, and the evidence a security leader can still produce."],
  [/Your CISO could go to jail\. Here's why your compliance program won't save them\./gi, "Personal reporting duties, and the evidence a security leader can still produce."],
  [/Who Goes to Jail When/gi, "Who Is Accountable When"],
  [/who goes to jail when/gi, "who is accountable when"],
  [/what evidence could you present that would keep you out of jail\?/gi, "what evidence could you still present?"],
  [/keep you out of jail/gi, "still be able to show"],
  [/gambling with jail time/gi, "carrying unnecessary legal risk"],
  [/From Fines to Jail Time/gi, "From Fines to Personal Criminal Exposure"],
  [/And someone is going to prison for the gap\./gi, "The organization still has to account for that gap."],
  [/And nobody is auditing them\./gi, "Most teams still have little visibility into those agents."],
  [/^## The Lie:/gm, "## The assumption:"],
  [/The Lie:/g, "The assumption:"],
  [/This is the lie\./g, "That assumption often does not hold."],
  [/Automated GRC/g, "runtime control"],
  [/in Automated GRC/g, "in runtime control"],
];

export function softenPublicMarkdown(markdown: string): string {
  return REPLACEMENTS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), markdown);
}
