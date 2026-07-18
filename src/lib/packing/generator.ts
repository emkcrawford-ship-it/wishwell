import type { PackingItem, QuestionnaireAnswers } from "@/lib/types";

let itemId = 0;
function nextId() {
  itemId += 1;
  return `pack_${itemId}`;
}

function item(category: string, label: string): PackingItem {
  return { id: nextId(), category, label, isChecked: false };
}

export function generatePackingList(answers: QuestionnaireAnswers): PackingItem[] {
  const items: PackingItem[] = [];

  items.push(
    item("Travel documents", "Photo ID / passport"),
    item("Travel documents", "Hotel and dining confirmation numbers"),
    item("Travel documents", "Park tickets or annual pass cards"),
    item("Travel documents", "Travel insurance details"),
    item("Clothing", "Weather-appropriate outfits, one per day plus a spare"),
    item("Clothing", "Lightweight rain jacket"),
    item("Shoes", "Broken-in walking shoes (2 pairs to rotate)"),
    item("Park bag", "Small backpack or crossbody bag"),
    item("Park bag", "Portable phone charger and cable"),
    item("Park bag", "Refillable water bottle"),
    item("Weather gear", "Sunscreen and lip balm with SPF"),
    item("Weather gear", "Hat or cap"),
    item("Electronics", "Phone with the official park app installed"),
    item("Electronics", "Extra charging cable for the hotel room"),
    item("Hotel supplies", "Basic toiletries"),
    item("Hotel supplies", "Refillable coffee essentials if the room has a maker"),
    item("Souvenir organization", "Packing cube or bag set aside for souvenirs on the way home"),
    item("Emergency items", "Small first-aid kit (bandages, pain reliever, motion-sickness remedy)"),
    item("Emergency items", "Printed copy of key reservations in case of a dead phone")
  );

  if (answers.travelMethod === "flying") {
    items.push(item("Travel documents", "Boarding passes"), item("Park bag", "TSA-compliant travel-size toiletries"));
  }
  if (answers.travelMethod === "driving") {
    items.push(item("Travel documents", "Vehicle registration and insurance card"), item("Park bag", "Car phone mount and charger"));
  }

  const hasChildren = (answers.numChildren ?? 0) > 0;
  if (hasChildren) {
    items.push(
      item("Child supplies", "Diapers, wipes, and a changing pad if applicable"),
      item("Child supplies", "Comfort item for naps or overstimulation"),
      item("Stroller supplies", "Stroller rain cover or umbrella clip"),
      item("Stroller supplies", "Stroller tag with contact information"),
      item("Emergency items", "Children's pain/fever reducer dosed for their weight")
    );
  }

  if (answers.hasAccessibilityNeeds) {
    items.push(
      item("Medical", "Any documentation relevant to accessibility services"),
      item("Medical", "Extra medication with a few days' buffer"),
      item("Medical", "Noise-reducing headphones if sensory needs apply")
    );
  }

  if (answers.wantsCharacterMeals) {
    items.push(item("Character outfits", "Autograph book and a fat pen or marker for character signings"));
  }

  items.push(item("Pool items", "Swimsuits and a quick-dry towel"), item("Pool items", "Reef-safe sunscreen for pool days"));

  return items;
}
