import ReactMarkdown from "react-markdown";

interface MarkdownProps {
  children: string;
  className?: string;
  inline?: boolean;
}

export default function Markdown({ children, className = "", inline = true }: MarkdownProps) {
  const Wrapper = inline ? 'span' : 'div';
  return (
    <Wrapper className={className}>
      <ReactMarkdown
        components={{
          h2: ({ children }) => <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-4">{children}</h2>,
          h3: ({ children }) => <h3 className="text-xl font-semibold text-gray-900 mt-8 mb-3">{children}</h3>,
          p: ({ children }) => inline ? <span>{children}</span> : <p className="mb-5 last:mb-0">{children}</p>,
          a: ({ href, children }) =>
            href?.startsWith("http://TODO") ? (
              <span className="bg-amber-100 text-amber-900 px-1 rounded" title="The draft has no link here yet">
                {children} [link TODO]
              </span>
            ) : (
              <a
                href={href}
                className="text-blue-600 hover:text-blue-800 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {children}
              </a>
            ),
          ul: ({ children }) => <ul className="list-disc list-outside ml-5 space-y-2 my-3">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal list-outside ml-5 space-y-2 my-3">{children}</ol>,
          li: ({ children }) => <li className="[&>p]:mb-0">{children}</li>,
        }}
      >
        {children}
      </ReactMarkdown>
    </Wrapper>
  );
}
