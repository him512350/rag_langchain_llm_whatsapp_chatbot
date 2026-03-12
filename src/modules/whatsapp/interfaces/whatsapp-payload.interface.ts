export interface WhatsAppWebhookPayload {
  object: string;
  entry: [
    {
      id: string;
      changes: [
        {
          value: {
            messaging_product: string;
            metadata: { display_phone_number: string; phone_number_id: string };
            messages?: [
              {
                from: string;
                id: string;
                timestamp: string;
                text: { body: string };
                type: string;
              },
            ];
          };
          field: string;
        },
      ];
    },
  ];
}
