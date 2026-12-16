import ParallaxTitle from "@/components/ParallaxTitle";

export default function Home() {
  return (
    <div className='flex flex-col items-center gap-6 self-center my-auto text-center select-none title-shadow'>
      <ParallaxTitle
        image='/Profile_Pic.jpg'
        className='text-[5rem]/[4rem] sm:text-[8rem]/[6rem] dissipate-animation'
      >
        Marcelo HR Senna
      </ParallaxTitle>
      <p className='max-w-xl text-base sm:text-xl font-semibold about-in'>
        Desenvolvedor de software que faz sistemas conversarem.
      </p>
    </div>
  );
}
