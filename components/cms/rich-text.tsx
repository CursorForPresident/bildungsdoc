import Link from "next/link";
import { parseRichText, type RichNode } from "@/lib/cms/rich-text";

function renderNodes(nodes: RichNode[], keyPrefix: string) {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === "text") {
      return <span key={key}>{node.value}</span>;
    }
    if (node.type === "br") {
      return <br key={key} />;
    }
    if (node.type === "strong") {
      return <strong key={key}>{renderNodes(node.children, key)}</strong>;
    }
    const external = node.href.startsWith("https:");
    if (external) {
      return (
        <a key={key} href={node.href} className="underline" rel="noopener noreferrer">
          {renderNodes(node.children, key)}
        </a>
      );
    }
    return (
      <Link key={key} href={node.href} className="underline">
        {renderNodes(node.children, key)}
      </Link>
    );
  });
}

export function RichText({ value }: { value: string }) {
  return <>{renderNodes(parseRichText(value), "rt")}</>;
}
