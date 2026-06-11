export type CreatePropertyResponse = {
    property: {
      id: string;
      name: string;
      domain: string | null;
    };
    snippet: string;
  };