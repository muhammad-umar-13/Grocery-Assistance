import { Type } from "@google/genai";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore/lite";
import { db } from "./firebase";
import type { WebSocket } from "ws";

export const toolDeclarations = [
  {
    name: "get_grocery_list",
    description: "Get all items in the grocery list with their favorite and needed status",
  },
  {
    name: "add_item_to_list",
    description: "Add a new item to the grocery list",
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Name of the item in English" },
        urduName: { type: Type.STRING, description: "Name of the item in Urdu script" },
        category: { type: Type.STRING, description: "Category of the item" },
        isFavorite: { type: Type.BOOLEAN, description: "Whether the item is a favorite" },
        isNeeded: { type: Type.BOOLEAN, description: "Whether the item is needed to be bought" },
        quantity: { type: Type.NUMBER, description: "Numeric quantity" },
        unit: { type: Type.STRING, description: "Unit (kg, liter, dozen, etc.)" }
      },
      required: ["name", "urduName", "category"]
    }
  },
  {
    name: "update_item_status",
    description: "Update an existing item's properties (status, quantity, unit, brand, etc.)",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "The unique ID of the item" },
        isFavorite: { type: Type.BOOLEAN, description: "New favorite status" },
        isNeeded: { type: Type.BOOLEAN, description: "New needed status" },
        quantity: { type: Type.NUMBER, description: "New quantity" },
        unit: { type: Type.STRING, description: "New unit" },
        brand: { type: Type.STRING, description: "New brand" },
        name: { type: Type.STRING, description: "New name in English" }
      },
      required: ["id"]
    }
  },
  {
    name: "remove_item_from_list",
    description: "Remove an item from the grocery list permanently",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "The unique ID of the item to remove" }
      },
      required: ["id"]
    }
  }
];

export async function executeTool(call: any, clientWs: WebSocket) {
  let result;
  try {
    if (call.name === "get_grocery_list") {
      const snapshot = await getDocs(collection(db, "items"));
      result = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } else if (call.name === "add_item_to_list") {
      const docRef = await addDoc(collection(db, "items"), {
        ...call.args,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      result = { success: true, id: docRef.id };
      clientWs.send(JSON.stringify({ action: `Added ${call.args.name} to list` }));
    } else if (call.name === "update_item_status") {
      const { id, ...updates } = call.args as any;
      const itemRef = doc(db, "items", id);
      await updateDoc(itemRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      result = { success: true };
      const actionMsg = updates.isNeeded ? "Added to buy list" : updates.isFavorite ? "Marked as favorite" : "Updated item";
      clientWs.send(JSON.stringify({ action: actionMsg }));
    } else if (call.name === "remove_item_from_list") {
      await deleteDoc(doc(db, "items", call.args.id));
      result = { success: true };
      clientWs.send(JSON.stringify({ action: "Removed item from list" }));
    }
  } catch (err) {
    console.error(`Tool execution error for ${call.name}:`, err);
    result = { error: String(err) };
  }
  return {
    name: call.name,
    id: call.id,
    response: { result }
  };
}
