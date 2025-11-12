<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

trait ApiResponseTrait
{
    /**
     * Success response with data
     */
    protected function successResponse($data = null, string $message = null, int $code = Response::HTTP_OK): JsonResponse
    {
        $response = [
            'status' => true,
        ];

        if ($message) {
            $response['message'] = $message;
        }

        if ($data !== null) {
            $response['data'] = $data;
        }

        return response()->json($response, $code);
    }

    /**
     * Success response with pagination meta
     */
    protected function successWithPagination($data, $paginator, string $message = null): JsonResponse
    {
        $response = [
            'status' => true,
        ];

        if ($message) {
            $response['message'] = $message;
        }

        $response['data'] = $data;
        $response['meta'] = [
            'total' => $paginator->total(),
            'per_page' => $paginator->perPage(),
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
        ];

        return response()->json($response);
    }

    /**
     * Error response
     */
    protected function errorResponse(string $message, int $code = Response::HTTP_BAD_REQUEST, $errors = null): JsonResponse
    {
        $response = [
            'status' => false,
            'message' => $message,
        ];

        if ($errors) {
            $response['errors'] = $errors;
        }

        return response()->json($response, $code);
    }

    /**
     * Created response
     */
    protected function createdResponse($data, string $message = 'Resource created successfully.'): JsonResponse
    {
        return $this->successResponse($data, $message, Response::HTTP_CREATED);
    }

    /**
     * Deleted response
     */
    protected function deletedResponse(string $message = 'Resource deleted successfully.'): JsonResponse
    {
        return $this->successResponse(null, $message);
    }
}