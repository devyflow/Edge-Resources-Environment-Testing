"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { engineerProfile } from "@/lib/engineer-profile";
import s from "./engineering-workspace.module.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export default function WorkResumePdf() {
  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [pages, setPages] = useState(0);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={stage} className={s.pdfStage}>
    <Document
      file={engineerProfile.resumeUrl}
      onLoadSuccess={({ numPages }) => setPages(numPages)}
      loading={<p className={s.pdfMessage} role="status">Loading PDF&hellip;</p>}
      error={<p className={s.pdfMessage} role="alert">The PDF couldn&apos;t be displayed. Use Download PDF to read it.</p>}
    >
      {width > 0 && Array.from({ length: pages }, (_, index) => <Page key={index} pageNumber={index + 1} width={width} className={s.pdfPage} />)}
    </Document>
  </div>;
}
