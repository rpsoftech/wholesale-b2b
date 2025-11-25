import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import DailyWearImage from "./DailyWearImage";
import HeaderImage from "./HeaderImage";

const ImageManagement = () => {
  const [activeTab, setActiveTab] = useState("navbar");

  return (
    <div className="w-full">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Image Management</h2>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-4">
          <TabsTrigger value="navbar">Navbar</TabsTrigger>
          <TabsTrigger value="dailywear">Daily Wear</TabsTrigger>
        </TabsList>

        <TabsContent value="navbar">
          <HeaderImage />
        </TabsContent>

        <TabsContent value="dailywear">
          <DailyWearImage />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ImageManagement;