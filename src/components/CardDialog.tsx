import { Dispatch, SetStateAction } from "react";
import { IProjectCard } from "./Card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Slabo_27px } from "next/font/google";
import { motion } from "framer-motion";

export interface IDialogCard {
    selectedProject: IProjectCard | null;
    setSelectedProject: Dispatch<SetStateAction<IProjectCard | null>>;
}

const slabo27px = Slabo_27px({
    weight: '400',
    subsets: ['latin'],
    display: 'swap'
})

export default function CardDialog({ selectedProject, setSelectedProject }: IDialogCard) {
    return (
        <>
            <Dialog
                modal={true}
                open={!!selectedProject}
                onOpenChange={(open) => !open && setSelectedProject(null)}
            >
                <DialogContent className="w-[calc(100%-3rem)] sm:w-[calc(100%-4rem)] max-w-screen-xl max-h-[80vh] overflow-auto dialog-content-animated">
                    <DialogHeader className="flex flex-col gap-2">
                        <DialogTitle className="tracking-[0.06em] text-[2.5rem]/9">{selectedProject?.name} - {selectedProject?.projectType}</DialogTitle>
                        <motion.div
                            key={selectedProject?.name}
                            initial="hidden"
                            animate="show"
                            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.25 } } }}
                            className="flex flex-wrap gap-2"
                        >
                            {selectedProject?.projectTags.map((tag, i) => (
                                <motion.span
                                    key={i}
                                    variants={{ hidden: { opacity: 0, scale: 0.8, y: 8 }, show: { opacity: 1, scale: 1, y: 0 } }}
                                    className="bg-muted px-2 py-1 rounded text-xs border-current border-2"
                                >{tag}</motion.span>
                            ))}
                        </motion.div>
                    </DialogHeader>
                    <div className="space-y-2">
                        <motion.div
                            key={selectedProject?.name}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className={`px-2 flex flex-col gap-2 indent-2 text-xl ${slabo27px.className}`}
                        >
                            {selectedProject?.description}
                        </motion.div>
                    </div>
                </DialogContent>
            </Dialog>

        </>
    )
}