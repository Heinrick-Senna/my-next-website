import HireDialog from "@/components/HireDialog";
import ParallaxTitle from "@/components/ParallaxTitle";
import { Button } from "@/components/ui/button";
import { DownloadIcon, FileTextIcon } from "lucide-react";
import * as motion from "framer-motion/client";

const cvFileName = "Currículo Marcelo Senna Atualizado.pdf";
const cvUrl = `/${encodeURIComponent(cvFileName)}`;

const buttonVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 120, damping: 14 } },
};

const buttonInteraction = {
  whileHover: { y: -4, scale: 1.04 },
  whileTap: { scale: 0.95 },
};

export default function Home() {
  return (
    <div className='home-page flex flex-col items-center gap-6 self-center my-auto text-center select-none title-shadow'>
      <ParallaxTitle
        image='/Profile_Pic.jpg'
        className='home-title dissipate-animation'
      >
        Marcelo HR Senna
      </ParallaxTitle>
      <p className='max-w-xl text-base sm:text-xl font-semibold about-in'>
        Desenvolvedor de software que faz sistemas conversarem.
      </p>
      <motion.div
        className="flex flex-col items-center gap-4 mt-5"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { delayChildren: 0.9, staggerChildren: 0.15 } } }}
      >
        <motion.div variants={buttonVariants} {...buttonInteraction}>
          <HireDialog />
        </motion.div>
        <div className="flex items-center justify-center gap-4">
          <motion.div variants={buttonVariants} {...buttonInteraction}>
            <Button asChild about="Ver Currículo" variant='outline'>
              <a href={cvUrl} target="_blank" rel="noopener noreferrer">
                Ver Currículo <FileTextIcon />
              </a>
            </Button>
          </motion.div>
          <motion.div variants={buttonVariants} {...buttonInteraction}>
            <Button asChild about="Baixar Currículo" variant='outline'>
              <a href={cvUrl} download={cvFileName}>
                Baixar Currículo <DownloadIcon />
              </a>
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
