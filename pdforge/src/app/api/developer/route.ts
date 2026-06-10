import { NextResponse } from 'next/server';

const apiDefinition = {
  name: 'PDForge Developer API',
  version: '1.0.0',
  baseUrl: '/api',
  endpoints: {
    listTools: {
      path: '/api/developer',
      method: 'GET',
      description: 'Returns a summary of available PDForge capabilities and public tool endpoints.',
    },
    cloudAuth: {
      path: '/api/cloud/callback',
      method: 'GET',
      description: 'Handles OAuth authorization code exchange for supported cloud providers.',
    },
  },
  usage: {
    example: 'fetch("/api/developer").then(res => res.json())',
  },
};

export async function GET() {
  return NextResponse.json(apiDefinition);
}
