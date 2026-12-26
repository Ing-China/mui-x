import {
  createSelector,
  createRootSelector,
  createSelectorMemoized,
} from '../../../utils/createSelector';
import {
  gridDataRowIdsSelector,
  gridRowsLookupSelector,
  gridRowTreeSelector,
} from '../rows/gridRowsSelector';
import type { GridStateCommunity } from '../../../models/gridStateCommunity';
import type { GridRowId, GridRowModel } from '../../../models/gridRows';
import {
  gridFilteredRowCountSelector,
  gridFilteredRowsLookupSelector,
} from '../filter/gridFilterSelector';
import { createRowSelectionManager } from '../../../models/gridRowSelectionManager';

export const gridRowSelectionStateSelector = createRootSelector(
  (state: GridStateCommunity) => state.rowSelection,
);

export const gridRowSelectionManagerSelector = createSelectorMemoized(
  gridRowSelectionStateSelector,
  createRowSelectionManager,
);

export const gridRowSelectionCountSelector = createSelector(
  gridRowSelectionStateSelector,
  gridFilteredRowCountSelector,
  gridFilteredRowsLookupSelector,
  gridRowTreeSelector,
  (selection, filteredRowCount, filteredRowsLookup, rowTree) => {
    if (selection.type === 'include') {
      return selection.ids.size;
    }
    // In exclude selection, all rows are selectable.
    // Only the excluded rows that pass the filters are part of `filteredRowCount`.
    let excludedRowCount = 0;
    for (const id of selection.ids) {
      if (rowTree[id] && filteredRowsLookup[id] !== false) {
        excludedRowCount += 1;
      }
    }
    return filteredRowCount - excludedRowCount;
  },
);

export const gridRowSelectionIdsSelector = createSelectorMemoized(
  gridRowSelectionStateSelector,
  gridRowsLookupSelector,
  gridDataRowIdsSelector,
  (selectionModel, rowsLookup, rowIds) => {
    const map = new Map<GridRowId, GridRowModel>();
    if (selectionModel.type === 'include') {
      for (const id of selectionModel.ids) {
        map.set(id, rowsLookup[id]);
      }
    } else {
      for (let i = 0; i < rowIds.length; i += 1) {
        const id = rowIds[i];
        if (!selectionModel.ids.has(id)) {
          map.set(id, rowsLookup[id]);
        }
      }
    }

    return map;
  },
);
