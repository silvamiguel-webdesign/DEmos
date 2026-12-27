import { renderToBuffer } from "@react-pdf/renderer";
import type { CvTemplateId } from "@/config/plans";
import type { CvData } from "../schema";
import { CvDocument } from "./templates";

export const renderCvPdf = (cv: CvData, template: CvTemplateId) => renderToBuffer(<CvDocument cv={cv} template={template} />);
