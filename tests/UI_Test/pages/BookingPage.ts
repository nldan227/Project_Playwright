import { Locator, Page } from "@playwright/test";
import { GeneralPage } from "./GeneralPage";

export class BookingPage extends GeneralPage {
    readonly departDateSelect: Locator;
    readonly departStationSelect: Locator;
    readonly arriveStationSelect: Locator;
    readonly seatTypeSelect: Locator;
    readonly ticketAmountSelect: Locator;
    readonly bookTicketBtn: Locator;
    readonly successMessage: Locator;
    readonly cancelBtn: Locator;
    readonly ticketTable: Locator;

    constructor(page: Page) {
        super(page);
        this.departDateSelect = page.locator('select[name="Date"]');
        this.departStationSelect = page.locator('select[name="DepartStation"]');
        this.arriveStationSelect = page.locator('select[name="ArriveStation"]');
        this.seatTypeSelect = page.locator('select[name="SeatType"]');
        this.ticketAmountSelect = page.locator('select[name="TicketAmount"]');
        this.bookTicketBtn = page.getByRole('button', { name: 'Book ticket' });
        this.successMessage = page.locator("//div[@id='content']/h1");
        this.cancelBtn = page.locator("//a[text()='Cancel']");
        this.ticketTable = page.locator('table.MyTable');
    }

    async selectFirstAvailableDepartDate() {
        await this.departDateSelect.selectOption({ index: 1 });
    }

    async selectDepartStation(station: string) {
        await this.departStationSelect.selectOption({ label: station });
    }

    async selectArriveStation(station: string) {
        await this.arriveStationSelect.selectOption({ label: station });
    }

    async selectSeatType(seatType: string) {
        await this.seatTypeSelect.selectOption({ label: seatType });
    }

    async selectTicketAmount(amount: string) {
        await this.ticketAmountSelect.selectOption({ label: amount });
    }

    async clickBookTicketButton() {
        await this.bookTicketBtn.click();
    }

    async cancelFirstTicket() {
        await this.cancelBtn.first().click();
    }

    async getSelectedDepartStation(): Promise<string> {
        return this.departStationSelect.locator('option:checked').innerText();
    }

    async getSelectedArriveStation(): Promise<string> {
        return this.arriveStationSelect.locator('option:checked').innerText();
    }

    async getBookedTicketInfo() {
        const row = this.ticketTable.locator('tr').nth(1);
        return {
            departStation: await row.locator('td').nth(0).innerText(),
            arriveStation: await row.locator('td').nth(1).innerText(),
            seatType:      await row.locator('td').nth(2).innerText(),
            amount:        await row.locator('td').nth(6).innerText(),
            totalPrice:    await row.locator('td').nth(7).innerText(),
        };
    }

    async clickTimetableBookTicketLink(departFrom: string, arriveTo: string) {
        await this.page.locator(
            `//tr[td[contains(text(),'${departFrom}')] and td[contains(text(),'${arriveTo}')]]//a[contains(text(),'book ticket')]`
        ).first().click();
    }
}
