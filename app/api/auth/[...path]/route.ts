import { getAuth } from '@/lib/auth';

export async function GET(request: Request) {
  return getAuth().handler().GET(request);
}

export async function POST(request: Request) {
  return getAuth().handler().POST(request);
}

export async function PUT(request: Request) {
  return getAuth().handler().PUT(request);
}

export async function DELETE(request: Request) {
  return getAuth().handler().DELETE(request);
}

export async function PATCH(request: Request) {
  return getAuth().handler().PATCH(request);
}
