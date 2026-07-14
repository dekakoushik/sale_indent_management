-- AlterTable
ALTER TABLE "SalesIndent" ADD COLUMN     "companyName" TEXT;

-- AddForeignKey
ALTER TABLE "SalesIndentItem" ADD CONSTRAINT "SalesIndentItem_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "ItemGroupMaster"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesIndentItem" ADD CONSTRAINT "SalesIndentItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ItemMaster"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
