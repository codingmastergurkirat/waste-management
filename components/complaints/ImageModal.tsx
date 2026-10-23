"use client";

import * as React from "react";
import Image from "next/image";
import { Modal } from "@/components/ui/Modal";

export interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  title: string;
}

export function ImageModal({
  isOpen,
  onClose,
  imageUrl,
  title,
}: ImageModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="4xl">
      <div className="relative w-full h-[60vh] max-h-[550px] bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-contain"
          sizes="90vw"
          priority
        />
      </div>
    </Modal>
  );
}
