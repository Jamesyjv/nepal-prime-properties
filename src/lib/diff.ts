import { Property, Client, Deal, Expense } from "@/types";
import { formatNPR } from "./formatters";

export function getPropertyDiff(oldProp: Property, newProp: Property): string[] {
  const changes: string[] = [];

  if (oldProp.asking_price !== newProp.asking_price) {
    changes.push(
      `Asking price: ${formatNPR(oldProp.asking_price)} → ${formatNPR(newProp.asking_price)}`
    );
  }

  if (oldProp.status !== newProp.status) {
    changes.push(`Status: ${oldProp.status} → ${newProp.status}`);
  }

  if (oldProp.purpose !== newProp.purpose) {
    changes.push(`Purpose: ${oldProp.purpose || "Sale"} → ${newProp.purpose || "Sale"}`);
  }

  if (oldProp.owner_name !== newProp.owner_name) {
    changes.push(`Owner: "${oldProp.owner_name || ""}" → "${newProp.owner_name || ""}"`);
  }

  if (oldProp.owner_phone !== newProp.owner_phone) {
    changes.push(`Owner phone: ${oldProp.owner_phone || "None"} → ${newProp.owner_phone || "None"}`);
  }

  if (oldProp.owner_alternate_phone !== newProp.owner_alternate_phone) {
    changes.push(`Owner alt phone: ${oldProp.owner_alternate_phone || "None"} → ${newProp.owner_alternate_phone || "None"}`);
  }

  if (oldProp.title !== newProp.title) {
    changes.push(`Title: "${oldProp.title}" → "${newProp.title}"`);
  }

  if (oldProp.type !== newProp.type) {
    changes.push(`Type: ${oldProp.type} → ${newProp.type}`);
  }

  if (oldProp.lalpurja_status !== newProp.lalpurja_status) {
    changes.push(`Lalpurja status: ${oldProp.lalpurja_status} → ${newProp.lalpurja_status}`);
  }

  if (oldProp.road_width !== newProp.road_width) {
    changes.push(`Road width: ${oldProp.road_width} → ${newProp.road_width}`);
  }

  if (oldProp.facing !== newProp.facing) {
    changes.push(`Facing: ${oldProp.facing} → ${newProp.facing}`);
  }

  if (oldProp.kitta_number !== newProp.kitta_number) {
    changes.push(`Kitta number: ${oldProp.kitta_number} → ${newProp.kitta_number}`);
  }

  if (oldProp.municipality !== newProp.municipality || oldProp.ward !== newProp.ward) {
    changes.push(
      `Location: ${oldProp.municipality} Ward ${oldProp.ward} → ${newProp.municipality} Ward ${newProp.ward}`
    );
  }

  if (
    oldProp.area_ropani !== newProp.area_ropani ||
    oldProp.area_aana !== newProp.area_aana ||
    oldProp.area_paisa !== newProp.area_paisa ||
    oldProp.area_daam !== newProp.area_daam ||
    oldProp.area_sqft !== newProp.area_sqft
  ) {
    changes.push(`Area dimensions updated`);
  }

  if (oldProp.photos?.length !== newProp.photos?.length) {
    changes.push(`Photos: ${oldProp.photos?.length || 0} → ${newProp.photos?.length || 0} images`);
  }

  if (oldProp.notes !== newProp.notes) {
    changes.push(`Notes: updated`);
  }

  return changes.length > 0 ? changes : ["Minor details updated"];
}

export function getClientDiff(oldClient: Client, newClient: Client): string[] {
  const changes: string[] = [];

  if (oldClient.name !== newClient.name) {
    changes.push(`Name: "${oldClient.name}" → "${newClient.name}"`);
  }

  if (oldClient.phone !== newClient.phone) {
    changes.push(`Phone: ${oldClient.phone} → ${newClient.phone}`);
  }

  if (oldClient.secondary_phone !== newClient.secondary_phone) {
    changes.push(`Secondary phone: ${oldClient.secondary_phone || "None"} → ${newClient.secondary_phone || "None"}`);
  }

  if (oldClient.whatsapp_number !== newClient.whatsapp_number) {
    changes.push(`WhatsApp: ${oldClient.whatsapp_number || "None"} → ${newClient.whatsapp_number || "None"}`);
  }

  if (oldClient.alternate_contact_name !== newClient.alternate_contact_name) {
    changes.push(`Alt contact: ${oldClient.alternate_contact_name || "None"} → ${newClient.alternate_contact_name || "None"}`);
  }

  if (oldClient.type !== newClient.type) {
    changes.push(`Type: ${oldClient.type} → ${newClient.type}`);
  }

  if (oldClient.budget !== newClient.budget) {
    changes.push(
      `Budget: ${formatNPR(oldClient.budget)} → ${formatNPR(newClient.budget)}`
    );
  }

  if (oldClient.next_follow_up !== newClient.next_follow_up) {
    changes.push(
      `Next follow-up: ${oldClient.next_follow_up || "None"} → ${newClient.next_follow_up || "None"}`
    );
  }

  if (oldClient.assigned_to !== newClient.assigned_to) {
    changes.push(
      `Assigned team member: ${oldClient.assigned_to_name || "Unassigned"} → ${newClient.assigned_to_name || "Unassigned"}`
    );
  }

  if (oldClient.lead_source !== newClient.lead_source) {
    changes.push(`Lead source: ${oldClient.lead_source} → ${newClient.lead_source}`);
  }

  if (oldClient.notes !== newClient.notes) {
    changes.push(`Notes: updated`);
  }

  return changes.length > 0 ? changes : ["Client information updated"];
}

export function getDealDiff(oldDeal: Deal, newDeal: Deal): string[] {
  const changes: string[] = [];

  if (oldDeal.stage !== newDeal.stage) {
    changes.push(`Stage: ${oldDeal.stage} → ${newDeal.stage}`);
  }

  if (oldDeal.agreed_price !== newDeal.agreed_price) {
    changes.push(
      `Agreed price: ${formatNPR(oldDeal.agreed_price)} → ${formatNPR(newDeal.agreed_price)}`
    );
  }

  if (oldDeal.token_amount !== newDeal.token_amount) {
    changes.push(
      `Token amount: ${formatNPR(oldDeal.token_amount)} → ${formatNPR(newDeal.token_amount)}`
    );
  }

  if (oldDeal.commission_percent !== newDeal.commission_percent) {
    changes.push(
      `Commission rate: ${oldDeal.commission_percent}% → ${newDeal.commission_percent}%`
    );
  }

  if (oldDeal.commission_amount !== newDeal.commission_amount) {
    changes.push(
      `Commission amount: ${formatNPR(oldDeal.commission_amount)} → ${formatNPR(newDeal.commission_amount)}`
    );
  }

  if (oldDeal.closing_member_id !== newDeal.closing_member_id) {
    changes.push(
      `Closing member: ${oldDeal.closing_member_name || "None"} → ${newDeal.closing_member_name || "None"}`
    );
  }

  const oldChecked = Object.values(oldDeal.checklist || {}).filter(Boolean).length;
  const newChecked = Object.values(newDeal.checklist || {}).filter(Boolean).length;
  if (oldChecked !== newChecked) {
    changes.push(`Document checklist: ${newChecked}/5 items completed`);
  }

  if (oldDeal.document_photos?.length !== newDeal.document_photos?.length) {
    changes.push(
      `Document photos: ${oldDeal.document_photos?.length || 0} → ${newDeal.document_photos?.length || 0} images`
    );
  }

  if (oldDeal.notes !== newDeal.notes) {
    changes.push(`Notes: updated`);
  }

  return changes.length > 0 ? changes : ["Deal details updated"];
}

export function getExpenseDiff(oldExp: Expense, newExp: Expense): string[] {
  const changes: string[] = [];

  if (oldExp.category !== newExp.category) {
    changes.push(`Category: ${oldExp.category} → ${newExp.category}`);
  }

  if (oldExp.amount !== newExp.amount) {
    changes.push(
      `Amount: ${formatNPR(oldExp.amount)} → ${formatNPR(newExp.amount)}`
    );
  }

  if (oldExp.date !== newExp.date) {
    changes.push(`Date: ${oldExp.date} → ${newExp.date}`);
  }

  if (oldExp.note !== newExp.note) {
    changes.push(`Note: "${oldExp.note}" → "${newExp.note}"`);
  }

  return changes.length > 0 ? changes : ["Expense details updated"];
}
