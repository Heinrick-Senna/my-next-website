"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";
import { DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { sendHireRequest } from "@/lib/hire";

export interface IHireRequest {
    description: string;
    email: string;
    phone: string;
    /** campo-armadilha anti-bot: deve ficar vazio */
    website?: string;
}

export interface IHireForm {
    onSubmit?: (data: IHireRequest) => Promise<void> | void;
    /** true quando renderizado dentro de um <Dialog> (usa DialogTitle/Description do Radix) */
    inDialog?: boolean;
    /** ação do botão após o envio; sem ela, mostra um link de volta para o início */
    onClose?: () => void;
}

type Errors = Partial<Record<"description" | "contact" | "email" | "phone", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldClass = "flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm transition-all placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
const item = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 160, damping: 16 } },
};

function validate({ description, email, phone }: IHireRequest): Errors {
    const errors: Errors = {};
    if (!description.trim()) errors.description = "Conte um pouco sobre o que você precisa.";
    if (!email.trim() && !phone.trim()) {
        errors.contact = "Preencha pelo menos uma forma de contato";
    }
    if (email.trim() && !EMAIL_RE.test(email.trim())) errors.email = "E-mail inválido.";
    if (phone.trim() && phone.replace(/\D/g, "").length < 10) errors.phone = "Telefone inválido (inclua o DDD).";
    return errors;
}

function formatPhone(value: string) {
    const d = value.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function FieldError({ message }: { message?: string }) {
    return (
        <AnimatePresence initial={false}>
            {message && (
                <motion.p
                    role="alert"
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-destructive overflow-hidden"
                >
                    {message}
                </motion.p>
            )}
        </AnimatePresence>
    );
}

export default function HireForm({ onSubmit, inDialog = false, onClose }: IHireForm) {
    const [data, setData] = useState<IHireRequest>({ description: "", email: "", phone: "", website: "" });
    const [errors, setErrors] = useState<Errors>({});
    const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

    const Title = inDialog ? DialogTitle : "h2";
    const Description = inDialog ? DialogDescription : "p";
    const Header = inDialog ? DialogHeader : "div";

    const update = (key: keyof IHireRequest, value: string) => {
        const next = { ...data, [key]: value };
        setData(next);
        if (Object.keys(errors).length) setErrors(validate(next));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const found = validate(data);
        setErrors(found);
        if (Object.keys(found).length) return;
        setStatus("sending");
        try {
            await (onSubmit ?? sendHireRequest)({ ...data, email: data.email.trim(), phone: data.phone.trim(), description: data.description.trim() });
            setStatus("sent");
        } catch {
            setStatus("idle");
            setErrors({ contact: "Não foi possível enviar agora. Tente novamente." });
        }
    };

    return (
        <AnimatePresence mode="wait" initial={false}>
            {status === "sent" ? (
                <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-3 py-8 text-center"
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
                    >
                        <CheckCircle2 size={56} />
                    </motion.div>
                    <Title className="text-2xl">Mensagem enviada!</Title>
                    <Description className="text-sm text-muted-foreground">Retornarei o contato assim que possível.</Description>
                    {onClose ? (
                        <Button variant="outline" className="mt-2" onClick={onClose}>Fechar</Button>
                    ) : (
                        <Button asChild variant="outline" className="mt-2"><Link href="/">Voltar ao início</Link></Button>
                    )}
                </motion.div>
            ) : (
                <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    variants={container}
                    initial="hidden"
                    animate="show"
                    exit={{ opacity: 0, y: -10 }}
                    className="flex flex-col gap-4"
                >
                    <Header>
                        <motion.div variants={item} className="flex flex-col gap-1.5">
                            <Title className="text-4xl tracking-[.08em]">Vamos conversar?</Title>
                            <Description className="text-sm text-muted-foreground">Deixe um e-mail ou telefone para contato e descreva o que você precisa.</Description>
                        </motion.div>
                    </Header>

                    <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="hire-email">E-mail</Label>
                            <Input
                                id="hire-email"
                                type="email"
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => update("email", e.target.value)}
                                placeholder="voce@email.com"
                                aria-invalid={!!(errors.email || errors.contact)}
                                className={errors.email || errors.contact ? "border-destructive" : ""}
                            />
                            <FieldError message={errors.email} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="hire-phone">Telefone</Label>
                            <Input
                                id="hire-phone"
                                type="tel"
                                autoComplete="tel"
                                value={data.phone}
                                onChange={(e) => update("phone", formatPhone(e.target.value))}
                                placeholder="(11) 91234-5678"
                                aria-invalid={!!(errors.phone || errors.contact)}
                                className={errors.phone || errors.contact ? "border-destructive" : ""}
                            />
                            <FieldError message={errors.phone} />
                        </div>
                    </motion.div>
                    <FieldError message={errors.contact} />

                    <motion.div variants={item} className="flex flex-col gap-2">
                        <Label htmlFor="hire-description">Descrição</Label>
                        <textarea
                            id="hire-description"
                            rows={6}
                            value={data.description}
                            onChange={(e) => update("description", e.target.value)}
                            placeholder="Ex.: preciso integrar meu ERP com o WhatsApp..."
                            aria-invalid={!!errors.description}
                            className={`${fieldClass} resize-none ${errors.description ? "border-destructive" : ""}`}
                        />
                        <FieldError message={errors.description} />
                    </motion.div>

                    {/* campo-armadilha: invisível para pessoas, bots costumam preenchê-lo */}
                            <input
                                type="text"
                                name="website"
                                tabIndex={-1}
                                autoComplete="off"
                                aria-hidden="true"
                                value={data.website ?? ""}
                                onChange={(e) => update("website", e.target.value)}
                                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                            />

                            <motion.div variants={item} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                        <Button type="submit" disabled={status === "sending"} className="w-full">
                            {status === "sending" ? <><Loader2 className="animate-spin" /> Enviando...</> : <>Enviar <Send /></>}
                        </Button>
                    </motion.div>
                </motion.form>
            )}
        </AnimatePresence>
    );
}
