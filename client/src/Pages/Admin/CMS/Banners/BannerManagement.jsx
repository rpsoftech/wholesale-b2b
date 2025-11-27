import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../components/ui/tabs";
import AnnouncementBanner from "./AnnouncementBanner";
import Banners from "./Banners";

const BannerManagement = () => {
  const [activeTab, setActiveTab] = useState("banners");

  return (
    <div className="w-full">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">CMS</h2>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-0">
          <TabsTrigger value="banners">Banners</TabsTrigger>
          <TabsTrigger value="announcement">Announcement Banner</TabsTrigger>
        </TabsList>

        <TabsContent value="banners">
          <Banners />
        </TabsContent>

        <TabsContent value="announcement">
          <AnnouncementBanner />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BannerManagement;