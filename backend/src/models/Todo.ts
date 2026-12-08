import { Schema, model, InferSchemaType } from 'mongoose';

const todoSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        const { _id, ...rest } = ret as Record<string, unknown> & { _id: unknown };
        return { id: String(_id), ...rest };
      },
    },
  }
);

todoSchema.index({ createdAt: -1 });

export type TodoDocument = InferSchemaType<typeof todoSchema>;
export const Todo = model('Todo', todoSchema);
