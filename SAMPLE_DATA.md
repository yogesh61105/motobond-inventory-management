# Motobond Industries – Sample Database Data

## Database

MongoDB Atlas

## Sample Products

The database includes the following sample adhesive tape products:

| Product | SKU | Category |
|---|---|---|
| Double Sided Foam Tape | MB-DS-001 | Bonding Solutions |
| Premium Masking Tape | MB-MK-002 | Surface Protection |
| Industrial Packaging Tape | MB-PK-003 | Packaging |
| Speciality Adhesive Tape | MB-SP-004 | Speciality Tapes |
| Cloth Duct Tape | MB-CD-005 | Industrial Tapes |

An additional test product, Premium Aluminium Foil Tape (MB-AF-006), is deactivated.

## Sample Vendor

**ABC Industrial Supplies**

Sample vendor details are stored in the vendors collection.

## Sample Inventory

The current sample inventory contains:

- Double Sided Foam Tape: 10 rolls, 250 metres.
- Premium Masking Tape: 7 rolls, 295 metres.
- Total available stock: 17 rolls, 545 metres.

The remaining three active products currently have no available rolls.

## Inventory Collections

The application uses the following MongoDB collections:

1. Products – Product information and individual roll records.
2. Vendors – Vendor contact and business information.
3. Movements – Stock receipts, cutting transactions and inventory movement history.

## Inventory Workflow

- Each roll is tracked individually.
- Stock receipts create individual roll records.
- Cutting reduces the remaining length of the selected roll.
- Stock movements are recorded with transaction details.
- Cutting beyond the available roll length is prevented.
- Deactivated products are excluded from active inventory.

## Note

The above records are illustrative sample data for academic demonstration. Actual inventory values may change when employees perform stock transactions.