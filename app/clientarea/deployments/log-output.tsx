
const BOTTOM_THRESHOLD_PX = 24;

/**
 */
export function LogOutput({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const elementRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (!followLatestRef.current) return;
    const frame = requestAnimationFrame(() => {
      const element = elementRef.current;
      if (element) element.scrollTop = element.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);

    >
  );
}
