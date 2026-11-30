import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Guard DOM mutations against third-party wrappers (e.g. Google Translate <font> tags)
if (typeof Node === 'function' && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      if (child.parentNode && this.contains(child)) {
        let currentParent: Node | null = child.parentNode;
        originalRemoveChild.call(currentParent, child);
        while (
          currentParent &&
          currentParent !== this &&
          currentParent.nodeName === 'FONT' &&
          currentParent.childNodes.length === 0
        ) {
          const parentToRemove: Node = currentParent;
          currentParent = currentParent.parentNode;
          if (currentParent) {
            originalRemoveChild.call(currentParent, parentToRemove);
          }
        }
        return child;
      }
      console.warn('Cannot remove a child from a different parent', child, this);
      return child;
    }
    return originalRemoveChild.apply(this, arguments as unknown as [T]) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (this.contains(referenceNode)) {
        let ref: Node | null = referenceNode;
        while (ref && ref.parentNode !== this) {
          ref = ref.parentNode;
        }
        if (ref) {
          return originalInsertBefore.call(this, newNode, ref) as T;
        }
      }
      console.warn('Cannot insert before a reference node from a different parent', referenceNode, this);
      return newNode;
    }
    return originalInsertBefore.apply(this, arguments as unknown as [T, Node | null]) as T;
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
