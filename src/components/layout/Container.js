const WIDTHS = {
  // Wide by default: the tools are the product and should use the screen.
  default: "max-w-[1440px]",
  prose: "max-w-3xl",
};

export default function Container({
  as: Tag = "div",
  size = "default",
  className = "",
  children,
}) {
  return (
    <Tag className={`mx-auto w-full ${WIDTHS[size]} px-4 sm:px-6 lg:px-10 ${className}`}>
      {children}
    </Tag>
  );
}
