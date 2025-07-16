import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { updateOrderStatus } from "../../../api/Admin/OrderApi";

export function OrderStatusDialog({ orderId, currentStatus, onStatusUpdate }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async () => {
    try {
      setIsUpdating(true);
      await updateOrderStatus(orderId, { status });
      toast.success("Order status updated successfully");
      onStatusUpdate();
      setOpen(false);
    } catch (error) {
      toast.error("Failed to update order status");
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="edit" size="sm" className={"text-xs"}>
          Update Status
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update Order Status</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4 w-full ">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[300px] sm:w-[370px] text-xs sm:text-sm">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING" className='text-xs sm:text-sm'>Pending</SelectItem>
                <SelectItem value="CONFIRMED"  className='text-xs sm:text-sm'>Confirmed</SelectItem>
                <SelectItem value="SHIPPED"  className='text-xs sm:text-sm'>Shipped</SelectItem>
                <SelectItem value="DELIVERED"  className='text-xs sm:text-sm'>Delivered</SelectItem>
                <SelectItem value="CANCELLED"  className='text-xs sm:text-sm'>Cancelled</SelectItem>
                <SelectItem value="RETURN_REQUESTED"  className='text-xs sm:text-sm'>Return Requested</SelectItem>
                <SelectItem value="RETURNED"  className='text-xs sm:text-sm'>Returned</SelectItem>
                <SelectItem value="REFUNDED"  className='text-xs sm:text-sm'>Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-2 ">
          <Button variant="outline" onClick={() => setOpen(false)} className={"text-xs sm:text-sm"}>
            Cancel
          </Button>
          <Button onClick={handleStatusUpdate} disabled={isUpdating} className={"text-xs sm:text-sm"}>
            {isUpdating ? "Updating..." : "Update Status"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}