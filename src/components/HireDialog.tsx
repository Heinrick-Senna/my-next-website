"use client";

import { useState } from "react";
import { BsPerson } from "react-icons/bs";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import HireForm, { IHireForm } from "./HireForm";

export type { IHireRequest } from "./HireForm";

interface IHireDialog extends Pick<IHireForm, "onSubmit"> {
    /** controle externo (ex.: aba "Contratar" do menu); sem ele o diálogo se controla sozinho */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** esconde o botão padrão quando o diálogo é aberto por outro elemento */
    hideTrigger?: boolean;
}

export default function HireDialog({ onSubmit, open: openProp, onOpenChange, hideTrigger = false }: IHireDialog) {
    const [openState, setOpenState] = useState(false);
    const open = openProp ?? openState;
    const setOpen = (value: boolean) => {
        setOpenState(value);
        onOpenChange?.(value);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {!hideTrigger && (
                <DialogTrigger asChild>
                    <Button about="Contratar" variant="outline">
                        Contratar para consultoria e projetos <BsPerson />
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="w-[calc(100%-3rem)] sm:max-w-2xl dialog-content-animated gap-6 p-8">
                {/* o conteúdo do Radix é desmontado ao fechar, então o formulário reinicia sozinho */}
                <HireForm inDialog onSubmit={onSubmit} onClose={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}
