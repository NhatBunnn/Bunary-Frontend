import { createContext, useCallback, useState } from "react";

export const AddToCollectionContext = createContext(null);

function AddToCollectionProvider({ children }) {
  const [openDialog, setOpenDialog] = useState(false);
  const [wordSet, setWordSet] = useState(null);
  const [targetItem, setTargetItem] = useState(null);

  const openAddToCollection = useCallback(({ itemType, itemId, title }) => {
    setTargetItem({ itemType, itemId, title });
    setWordSet(null);
    setOpenDialog(true);
  }, []);

  const closeAddToCollection = useCallback(() => {
    setOpenDialog(false);
    setTargetItem(null);
    setWordSet(null);
  }, []);

  return (
    <AddToCollectionContext.Provider
      value={{
        setOpenDialog,
        openDialog,
        wordSet,
        setWordSet,
        targetItem,
        setTargetItem,
        openAddToCollection,
        closeAddToCollection,
      }}
    >
      {children}
    </AddToCollectionContext.Provider>
  );
}

export default AddToCollectionProvider;
