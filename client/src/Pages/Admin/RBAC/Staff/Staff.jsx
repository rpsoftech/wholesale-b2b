import React, { useEffect, useState } from "react";
import { Skeleton } from "../../../../components/ui/skeleton";
import { Pencil } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "sonner";

const Staff = () => {


  const [loading, setLoading] = useState(false);
  const [staff, setStaff] = useState([]);


  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAllStaff();
      setStaff(res.data);
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <div className="w-full poppins">
        <div className="mb-4">
          <h2 className="text-2xl font-semibold mb-4">RBAC</h2>
          <div className="flex flex-row items-center justify-between gap-4">
            <p className="text-md font-semibold ">Staff</p>
            <div className="flex items-center gap-2">
              <Button
                className="addButton bg-Lime text-black"
                
              >
                <FiPlus />
                Create Employee
              </Button>
            </div>
          </div>
        </div>

        <div
          className="grid gap-4 bg-[#f0f6f9]"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          }}
        >
          {loading ? (
            <>
              <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                <div className="absolute top-3 right-3 flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                </div>
                <Skeleton className="h-6 w-1/3 mb-2" />
                <div className="mb-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4 mt-1" />
                </div>
                <div>
                  <Skeleton className="h-4 w-1/4 mb-1" />
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>
            </>
          ) : staff.length > 0 ? (
            staff.map((item, index) => (
              <div
                key={index}
                className="cardBG rounded-3xl shadow-md p-5 w-full relative"
              >
                <div className="absolute top-3 right-3 flex gap-2">
                  <Button
                    variant={"edit"}
                    className="p-1 border border-[#979797]"
                    onClick={() => handleEditPermission(item.id)}
                  >
                    <Pencil size={16} />
                  </Button>

                  <Button
                    variant="edit"
                    className="text-[10px] md:text-sm px-2 rounded-sm hover:shadow-xl border border-[#979797]"
                    onClick={() => handleDeleteClick(item.id)}
                  >
                    <FiTrash2 />
                  </Button>
                </div>

                <h2 className="text-lg font-semibold mb-2">{item.label}</h2>

                <div className="mt-4">
                  <span className="font-medium text-black text-sm block mb-2">
                    Roles Assigned
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {item.roles.length > 0 ? (
                      item.roles.map((ro, i) => (
                        <span
                          key={i}
                          className="text-xs bg-white px-3 py-1 rounded-full drop-shadow-md"
                        >
                          {ro.role?.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs bg-white px-3 py-1 rounded-full drop-shadow-md">
                        No roles assigned
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center text-2xl py-10 text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Staff;
