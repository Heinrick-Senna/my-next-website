/**
 * Título preenchido com a foto (background-clip: text). O restante das
 * letras usa a cor do texto (contrária ao tema).
 */
export default function ParallaxTitle({
  children,
  className = "",
  image,
}: {
  children: React.ReactNode;
  className?: string;
  image: string;
}) {
  return (
    <h1
      className={className}
      style={{
        ['--extra-filter' as string]: "grayscale(1)",
        backgroundImage: `url(${image}), linear-gradient(currentColor, currentColor)`,
        backgroundSize: "auto 617.5%, 100% 100%",
        backgroundRepeat: "no-repeat, no-repeat",
        backgroundPosition: "calc(50% - 0.5rem) calc(38% - 0.5rem), 0 0",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      {children}
    </h1>
  );
}
