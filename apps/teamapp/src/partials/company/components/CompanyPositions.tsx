import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Briefcase, Plus, Trash2 } from "lucide-react";
import { AppDispatch, RootState } from "@/store/Store";
import {
  createPosition,
  deletePosition,
  getAllPositions,
  updatePosition,
} from "@rofodio/store/position-slice";
import { Position } from "@rofodio/types/positions";
import ConfirmationModal from "@rofodio/ui/confirmation-modal";
import showToast from "@rofodio/utils/show-toast";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from "@rofodio/ui/loading-spinner";

const CompanyPositions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { positions, statuses } = useSelector(
    (state: RootState) => state.positions
  );

  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [addPositionModalOpen, setAddPositionModalOpen] = useState(false);
  const [editPositionModalOpen, setEditPositionModalOpen] = useState(false);
  const [deletePositionModalOpen, setDeletePositionModalOpen] = useState(false);

  // Form states
  const [positionName, setPositionName] = useState("");
  const [editPositionName, setEditPositionName] = useState("");

  useEffect(() => {
    dispatch(getAllPositions());
  }, [dispatch]);

  const handleAddPosition = () => {
    if (positionName.trim()) {
      dispatch(
        createPosition({
          name: positionName.trim(),
        })
      ).then((res: any) => {
        console.log("Create Position Response:", res);
        if (res?.type?.includes('fulfilled')) {
          showToast("Position created successfully!", "success");
          setPositionName("");
          setAddPositionModalOpen(false);
        } else if ((res.payload as Record<string, any>).type === "DUPLICATE_KEY") {
          showToast(res?.payload?.error, "error")
        }
        else {
          showToast("Failed to create position. Please try again later.", "error");
        }
        dispatch(getAllPositions());

      });
    }
  };

  const handleEditPosition = () => {
    if (selectedPosition && editPositionName.trim()) {
      dispatch(
        updatePosition({
          id: selectedPosition.id,
          name: editPositionName.trim(),
        })
      ).then((res) => {
        if (res?.type?.includes('fulfilled')) {
          showToast("Position updated successfully!", "success");
        } else {
          showToast("Failed to update position. Please try again later.", "error");
        }
        dispatch(getAllPositions());
        setEditPositionName("");
        setSelectedPosition(null);
        setEditPositionModalOpen(false);
      });
    }
  };

  const handleDeletePosition = () => {
    if (selectedPosition) {
      dispatch(deletePosition(selectedPosition.id)).then((res) => {
        if (res?.type?.includes('fulfilled')) {
          showToast("Position deleted successfully!", "success");
        } else {
          showToast("Failed to delete position. Please try again later.", "error");
        }
        dispatch(getAllPositions());
        setSelectedPosition(null);
        setDeletePositionModalOpen(false);
      });
    }
  };

  const openEditModal = (position: Position) => {
    setSelectedPosition(position);
    setEditPositionName(position.name);
    setEditPositionModalOpen(true);
  };

  const openDeleteModal = (position: Position) => {
    setSelectedPosition(position);
    setDeletePositionModalOpen(true);
  };

  const handleDropdownAction = (key: string, position: Position) => {
    switch (key) {
      case "edit":
        openEditModal(position);
        break;
      case "delete":
        openDeleteModal(position);
        break;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
      <div className="p-6">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center">
            <Briefcase className="mr-2 text-primary-600 dark:text-primary-500" size={20} />
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
              Positions
            </h3>
          </div>

          <button
            onClick={() => setAddPositionModalOpen(true)}
            className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
          >
            <Plus className="mr-1.5" size={14} />
            Add Position
          </button>
        </div>

        <div className="mb-6 max-h-[400px] min-h-48 overflow-y-auto pr-2 positions-scrollbar">
          {statuses.getAllPositionsStatus === "loading" ? 
          <LoadingSpinner notScreenSize={true} />
          :
          <div>
              {positions && positions?.length > 0 ? (
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {positions?.map((position: Position) => (
                    <li
                      key={position?.id}
                      className="py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md px-3 transition-colors duration-150"
                    >
                      <div className="flex-grow max-w-[60%] pr-4">
                        <span className="block font-medium text-gray-900 dark:text-gray-100 truncate">
                          {position?.name}
                        </span>
                      </div>
                      <button onClick={() => {
                        openDeleteModal(position)
                      }}>
                        <Trash2 className="text-red-500 hover:text-red-300 w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                // <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-md">
                //   <Briefcase className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
                //   <p>No available positions yet</p>
                //   <p className="text-sm mt-1">Click "Add Position" to create one</p>
                // </div>
                <NoDataMsg />
              )}
          </div>
          }
          
        </div>
      </div>

      {/* Add Position Modal */}
      {addPositionModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Add New Position
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Position Name
              </label>
              <input
                type="text"
                value={positionName}
                onChange={(e) => setPositionName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-gray-100"
                placeholder="Enter position name"
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddPosition();
                  }
                }}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setAddPositionModalOpen(false);
                  setPositionName("");
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleAddPosition}
                disabled={!positionName.trim() || statuses.createPositionStatus === "loading"}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {statuses.createPositionStatus === "loading" ? "Adding..." : "Add Position"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Position Modal */}
      {editPositionModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Edit Position
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Position Name
              </label>
              <input
                type="text"
                value={editPositionName}
                onChange={(e) => setEditPositionName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-gray-100"
                placeholder="Enter position name"
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleEditPosition();
                  }
                }}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setEditPositionModalOpen(false);
                  setEditPositionName("");
                  setSelectedPosition(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleEditPosition}
                disabled={!editPositionName.trim() || statuses.updatePositionStatus === "loading"}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {statuses.updatePositionStatus === "loading" ? "Updating..." : "Update Position"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Position Modal */}
      <ConfirmationModal
        isOpen={deletePositionModalOpen}
        onClose={() => {
          setDeletePositionModalOpen(false);
          setSelectedPosition(null);
        }}
        onConfirm={handleDeletePosition}
        title="Delete Position"
        message={
          selectedPosition
            ? `Please exercise caution when deleting this position, as it may be linked to related data. This action is irreversible.`
            : ""
        }
        status={statuses.deletePositionStatus}
        type="delete"
      />
    </div>
  );
};

export default CompanyPositions;
